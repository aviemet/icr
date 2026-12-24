# == Schema Information
#
# Table name: pay_periods
#
#  id              :uuid             not null, primary key
#  approved_at     :datetime
#  config_snapshot :jsonb
#  ends_at         :datetime
#  finalized_at    :datetime
#  period_type     :integer
#  slug            :string           not null
#  starts_at       :datetime
#  status          :integer
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#
# Indexes
#
#  index_pay_periods_on_slug                   (slug) UNIQUE
#  index_pay_periods_on_starts_at_and_ends_at  (starts_at,ends_at) UNIQUE
#
class PayPeriod < ApplicationRecord
  include PgSearchable

  CALCULATED_SNAPSHOT_KEYS = %w[
    calculated_at
    calculated_by_id
    calculated_summary
    calculated_employee_hours
  ].freeze

  pg_search_config(against: [:starts_at, :ends_at, :status, :approved_at, :period_type, :config_snapshot])

  resourcify

  enum :status, {
    open: 0,
    calculated: 1,
    finalized: 2,
  }, default: :open, validate: true

  enum :period_type, {
    weekly: 0,
    bi_weekly: 1,
    semi_monthly: 2,
    monthly: 3,
  }, validate: { allow_nil: true }

  has_many :timesheets, dependent: :destroy
  has_many :adjustments, class_name: "Payroll::Adjustment", dependent: :destroy, inverse_of: :pay_period

  before_validation :assign_slug_from_starts_at, on: :create
  before_validation :assign_create_defaults, on: :create
  after_create :sync_shifts!

  before_destroy :prevent_destroy_when_locked, prepend: true

  scope :includes_associated, -> { includes(:timesheets) }
  scope :recent_first, -> { order(ends_at: :desc) }

  def to_param
    slug
  end

  def period_dates_iso
    [starts_at, ends_at].map { |date| date.strftime("%FT%T%:z") }
  end

  def finalized?
    finalized_at.present?
  end

  def run_status
    return "finalized" if finalized?
    return "calculated" if calculated?

    "open"
  end

  def calculated_summary
    snapshot_hash["calculated_summary"]
  end

  def finalized_summary
    snapshot_hash["finalized_summary"]
  end

  def calculated_employee_hours
    snapshot_hash["calculated_employee_hours"] || {}
  end

  def service_type_rules
    snapshot_hash["service_type_rules"]
  end

  def calculate!(user)
    if finalized?
      errors.add(:base, "already finalized")
      raise ActiveRecord::RecordInvalid, self
    end

    sync_shifts!
    ids = employee_ids
    hours = Payroll::EmployeePeriodHours.call(self, ids)
    summary = Payroll::PeriodSummary.new(self, employee_ids: ids, hours: hours).call

    PaperTrail.request(whodunnit: user.id) do
      update!(
        status: :calculated,
        config_snapshot: snapshot_hash
          .except("calculation_invalidated_at")
          .merge(
            "calculated_at" => Time.current.iso8601,
            "calculated_by_id" => user.id.to_s,
            "calculated_summary" => summary.except(:exception_counts).as_json,
            "calculated_employee_hours" => hours.as_json,
            "period_type" => period_type.presence || Setting.payroll_period_type,
          ),
      )
    end
  end

  def calculation_invalidated?
    open? && snapshot_hash["calculation_invalidated_at"].present?
  end

  def invalidate_calculation!
    return if finalized?
    return unless calculated?

    update!(
      status: :open,
      config_snapshot: snapshot_hash.except(*CALCULATED_SNAPSHOT_KEYS).merge(
        "calculation_invalidated_at" => Time.current.iso8601,
      ),
    )
  end

  def finalize!(user)
    if finalized?
      errors.add(:base, "already finalized")
      raise ActiveRecord::RecordInvalid, self
    end

    unless calculated?
      errors.add(:base, "must be calculated")
      raise ActiveRecord::RecordInvalid, self
    end

    summary = calculated_summary.presence || Payroll::PeriodSummary.call(self).except(:exception_counts).as_json

    PaperTrail.request(whodunnit: user.id) do
      update!(
        status: :finalized,
        finalized_at: Time.current,
        config_snapshot: snapshot_hash.merge(
          "finalized_summary" => summary,
          "payroll_period_type" => period_type.presence || Setting.payroll_period_type,
          "service_type_rules" => ServiceType.all.to_h { |service_type|
            [service_type.id, service_type.slice(:name, :billable, :payable)]
          },
        ),
      )
    end
  end

  def record_export!(user)
    unless finalized?
      errors.add(:base, "must be finalized")
      raise ActiveRecord::RecordInvalid, self
    end

    versions.create!(
      event: "export",
      whodunnit: user.id.to_s,
    )
  end

  def record_adjustment!(user:, reason:, change_set:, timesheet: nil, employee: nil, &block)
    unless finalized?
      errors.add(:base, "must be finalized")
      raise ActiveRecord::RecordInvalid, self
    end

    transaction do
      adjustment = adjustments.create!(
        user: user,
        reason: reason,
        change_set: change_set,
        timesheet: timesheet,
        employee: employee,
      )
      block&.call(adjustment)
      adjustment
    end
  end

  def self.starting_on(date)
    where(starts_at: date.in_time_zone.all_day).order(:created_at, :starts_at).first
  end

  # Reads stored dates so a later change to the payroll schedule keeps finalized periods locked.
  def self.finalized_covering?(time)
    where.not(finalized_at: nil).exists?(["starts_at <= :time AND ends_at >= :time", { time: time }])
  end

  def self.for_period_dates(period_start_date, period_end_date)
    starting_on(period_start_date) || create!(
      starts_at: period_start_date.in_time_zone.beginning_of_day,
      ends_at: period_end_date.in_time_zone.end_of_day,
    )
  end

  # A shift that crosses a boundary is paid from both periods, so its hours sit in both snapshots.
  def self.invalidate_calculations_between!(range_start, range_end)
    return if range_start.blank? || range_end.blank?

    calculated
      .where(starts_at: ...range_end)
      .where("pay_periods.ends_at > ?", range_start)
      .find_each(&:invalidate_calculation!)
  end

  def self.shifts_overlapping_period(pay_period)
    event_ids = Calendar::Event
      .for_schedule_range(pay_period.starts_at, pay_period.ends_at)
      .select(:id)

    Shift.where(calendar_event_id: event_ids)
  end

  def assigned_shifts
    self.class.shifts_overlapping_period(self).assigned
  end

  def employee_ids
    assigned_shifts.distinct.pluck(:employee_id)
  end

  def shift_occurrences(shifts)
    shift_list = Array(shifts)
    ActiveRecord::Associations::Preloader.new(records: shift_list, associations: [:service_type, :shift_notes]).call
    rows = shift_list.flat_map { |shift| shift.occurrences_in(self) }
      .sort_by { |row| [row.starts_at, row.id.to_s] }
    Payroll::ShiftOccurrence.preload_approvals!(rows)
    Payroll::ShiftOccurrence.preload_overrides!(rows)
  end

  def self.attach_shift!(shift)
    return if shift.employee_id.blank?

    shift_date = shift.start_time&.to_date
    return if shift_date.blank?

    period_start, period_end = Payroll::Period.period_dates(shift_date)
    pay_period = for_period_dates(period_start, period_end)
    timesheet = pay_period.timesheets.find_or_create_by!(employee_id: shift.employee_id)
    timesheet.update!(approved_at: nil) if timesheet.approved_at.present?
    shift.clear_facilitator_approval! if shift.facilitator_approved?
    pay_period.invalidate_calculation!
    shift.invalidate_period_calculations!
    return pay_period if shift.timesheet_id == timesheet.id

    shift.update_column(:timesheet_id, timesheet.id) # rubocop:disable Rails/SkipsModelValidations
    pay_period
  end

  def sync_shifts!
    shifts_in_range = assigned_shifts
    in_range_employee_ids = shifts_in_range.distinct.pluck(:employee_id)
    return if in_range_employee_ids.empty?

    timesheets_by_employee_id = timesheets.index_by(&:employee_id)
    in_range_employee_ids.each do |employee_id|
      timesheets_by_employee_id[employee_id] ||= timesheets.find_or_create_by!(employee_id: employee_id)
    end

    misplaced = misplaced_shift_ids_by_employee(shifts_in_range)
    return if misplaced.empty?

    misplaced.each do |employee_id, shift_ids|
      Shift.where(id: shift_ids).update_all(timesheet_id: timesheets_by_employee_id.fetch(employee_id).id) # rubocop:disable Rails/SkipsModelValidations
    end
    invalidate_calculation!
  end

  def reattach_out_of_range_shifts!
    Shift.joins(:timesheet, :calendar_event)
      .where(timesheets: { pay_period_id: id })
      .find_each do |shift|
        shift_date = shift.start_time&.to_date
        next if shift_date.blank?
        next if shift_date.between?(starts_at.to_date, ends_at.to_date)

        self.class.attach_shift!(shift)
      end
  end

  private

  # A shift belongs to the period it starts in, the same rule as attach_shift!. A crossing shift
  # keeps that one owner, so syncing the neighboring period leaves it in place.
  def misplaced_shift_ids_by_employee(shifts)
    shifts
      .where(calendar_event_id: Calendar::Event.where(starts_at: starts_at..ends_at).select(:id))
      .where.not(calendar_event_id: Calendar::Event.joins(:recurring_patterns).select(:id))
      .left_outer_joins(:timesheet)
      .where("shifts.timesheet_id IS NULL OR timesheets.pay_period_id IS DISTINCT FROM ?", id)
      .pluck(:employee_id, :id)
      .group_by(&:first)
      .transform_values { |rows| rows.map(&:last) }
  end

  def snapshot_hash
    (config_snapshot.presence || {}).deep_stringify_keys
  end

  def assign_slug_from_starts_at
    return if starts_at.blank?

    self.slug = starts_at.to_date.iso8601
  end

  def assign_create_defaults
    self.status = :open if status.blank?
    self.period_type ||= Setting.payroll_period_type
    self.config_snapshot = {} if config_snapshot.blank?
  end

  def prevent_destroy_when_locked
    if finalized?
      errors.add(:base, "cannot delete a finalized pay period")
      throw :abort
    end

    return unless timesheets.where.not(approved_at: nil).exists?

    errors.add(:base, "cannot delete pay period with approved timesheets")
    throw :abort
  end
end
