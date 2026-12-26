# == Schema Information
#
# Table name: shifts
#
#  id                      :uuid             not null, primary key
#  facilitator_approved_at :date
#  ihss                    :boolean          default(FALSE), not null
#  mileage                 :decimal(8, 2)
#  created_at              :datetime         not null
#  updated_at              :datetime         not null
#  calendar_event_id       :uuid             not null
#  employee_id             :uuid
#  service_type_id         :uuid             not null
#  support_contact_id      :uuid
#  timesheet_id            :uuid
#
# Indexes
#
#  index_shifts_on_calendar_event_id   (calendar_event_id) UNIQUE
#  index_shifts_on_employee_id         (employee_id)
#  index_shifts_on_service_type_id     (service_type_id)
#  index_shifts_on_support_contact_id  (support_contact_id)
#  index_shifts_on_timesheet_id        (timesheet_id)
#
# Foreign Keys
#
#  fk_rails_...  (calendar_event_id => calendar_events.id)
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (service_type_id => service_types.id)
#  fk_rails_...  (support_contact_id => client_support_contacts.id)
#  fk_rails_...  (timesheet_id => timesheets.id)
#
class Shift < ApplicationRecord
  include PgSearchable

  pg_search_config(against: [:employee_id])

  resourcify

  belongs_to :employee, optional: true
  belongs_to :support_contact, class_name: "Client::SupportContact", optional: true
  belongs_to :calendar_event, class_name: "Calendar::Event"
  belongs_to :timesheet, optional: true
  belongs_to :service_type

  has_many :occurrence_approvals,
    class_name: "ShiftOccurrenceApproval",
    dependent: :delete_all,
    inverse_of: :shift

  has_many :occurrence_overrides,
    class_name: "ShiftOccurrenceOverride",
    dependent: :delete_all,
    inverse_of: :shift

  has_one :scheduling_notice,
    class_name: "ShiftSchedulingNotice",
    dependent: :destroy,
    inverse_of: :shift

  has_one :time_off_request,
    class_name: "TimeOff::Request",
    dependent: :nullify,
    inverse_of: :shift

  has_many :shift_notes,
    dependent: :destroy,
    inverse_of: :shift

  has_one :clock_entry,
    dependent: :restrict_with_error,
    inverse_of: :shift

  validates :calendar_event_id, uniqueness: true
  validate :assignee_present
  validate :no_overlapping_shifts_for_employee
  validate :event_must_not_recur
  validate :clocked_shift_keeps_employee, on: :update

  before_validation :normalize_blank_employee_id
  before_validation :normalize_blank_support_contact_id
  before_validation :assign_default_service_type

  after_create :attach_to_containing_pay_period

  accepts_nested_attributes_for :calendar_event

  delegate :starts_at, :ends_at, to: :calendar_event

  def start_time
    calendar_event&.starts_at
  end

  def end_time
    calendar_event&.ends_at
  end

  def duration_hours
    return 0 if start_time.blank? || end_time.blank?

    (end_time - start_time) / 1.hour.to_f
  end

  scope :assigned, -> { where.not(employee_id: nil) }
  scope :future, -> {
    joins(:calendar_event).where(calendar_events: { starts_at: Time.current.. })
  }
  # Shifts scheduled in the range plus shifts whose clocked time reaches into it.
  scope :paid_between, ->(range_start, range_end) {
    where(calendar_event_id: Calendar::Event.for_schedule_range(range_start, range_end).select(:id))
      .or(where(id: ClockEntry.paid_between(range_start, range_end).select(:shift_id)))
  }
  scope :includes_associated, -> { includes(:calendar_event, :timesheet, :service_type) }
  scope :with_occurrence_approval, -> {
    where(id: ShiftOccurrenceApproval.select(:shift_id))
  }
  scope :without_occurrence_approval, -> {
    where.not(id: ShiftOccurrenceApproval.select(:shift_id))
  }

  def note_client_ids
    calendar_event&.clients&.map(&:id) || []
  end

  def note_for(client_id)
    notes = shift_notes.to_a
    notes.find { |note| note.client_id.present? && note.client_id == client_id } ||
      notes.find { |note| note.client_id.nil? }
  end

  def service_note_status
    notes = shift_notes.to_a
    return "missing" if notes.empty?

    client_ids = note_client_ids
    return notes.any?(&:submitted?) ? "submitted" : "draft" if client_ids.empty?

    client_ids.all? { |client_id| note_for(client_id)&.submitted? } ? "submitted" : "draft"
  end

  def service_note_required_missing?(now = Time.current)
    return false unless service_type&.requires_notes?

    event_ends_at = calendar_event&.ends_at
    event_ends_at.present? && event_ends_at <= now && service_note_status != "submitted"
  end

  def service_note_submitted_late?
    shift_notes.to_a.any?(&:submitted_late?)
  end

  def facilitator_approved?
    occurrence_approvals.exists?
  end

  def occurrences_in(pay_period)
    occurrences_between(
      pay_period.starts_at,
      pay_period.ends_at,
      window: Payroll::Hours::PeriodWindow.for(pay_period),
    )
  end

  # A clocked shift lands where it was worked, which can differ from where it was scheduled.
  def occurrences_between(range_start, range_end, window: nil)
    return [] if calendar_event.blank?

    clocked = clock_entry&.complete_interval?
    return [] if clocked && (clock_entry.effective_starts_at >= range_end || clock_entry.effective_ends_at <= range_start)

    expand_from, expand_to = clocked ? [calendar_event.starts_at, calendar_event.ends_at] : [range_start, range_end]
    calendar_event.occurrences_in(expand_from, expand_to).map do |occurrence|
      Payroll::ShiftOccurrence.new(self, occurrence, window: window)
    end
  end

  def clear_facilitator_approval!
    ShiftOccurrenceApproval.where(shift_id: id).delete_all
  end

  def clear_occurrence_overrides!
    ShiftOccurrenceOverride.where(shift_id: id).delete_all
  end

  def invalidate_period_calculations!
    PayPeriod.invalidate_calculations_between!(start_time, end_time)
    return unless clock_entry&.complete_interval?

    PayPeriod.invalidate_calculations_between!(clock_entry.effective_starts_at, clock_entry.effective_ends_at)
  end

  def invalidate_approvals!
    clear_facilitator_approval!
    clear_occurrence_overrides!
    timesheet&.pay_period&.invalidate_calculation!
    invalidate_period_calculations!
    return if timesheet.blank?
    return if timesheet.approved_at.blank?

    timesheet.update!(approved_at: nil)
  end

  private

  def normalize_blank_employee_id
    self.employee_id = nil if employee_id.blank?
  end

  def normalize_blank_support_contact_id
    self.support_contact_id = nil if support_contact_id.blank?
  end

  def assign_default_service_type
    return if service_type_id.present?

    self.service_type = ServiceType.default
  end

  def assignee_present
    return if employee_id.present? || support_contact_id.present?

    errors.add(:base, I18n.t("shifts.errors.assignee_required"))
  end

  def no_overlapping_shifts_for_employee
    message = Shifts::Overlap.message_for(self)
    return if message.blank?

    errors.add(:base, message)
  end

  def clocked_shift_keeps_employee
    return unless employee_id_changed? && clock_entry.present?

    errors.add(:base, I18n.t("shifts.errors.clocked_reassign"))
  end

  def event_must_not_recur
    return if calendar_event.blank?
    return unless Calendar::RecurringPattern.exists?(calendar_event_id: calendar_event.id)

    errors.add(:base, I18n.t("activerecord.errors.models.calendar/event.shifts_cannot_recur"))
  end

  def attach_to_containing_pay_period
    PayPeriod.attach_shift!(self)
  end
end
