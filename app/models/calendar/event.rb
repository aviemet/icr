# == Schema Information
#
# Table name: calendar_events
#
#  id          :uuid             not null, primary key
#  all_day     :boolean          default(FALSE), not null
#  ends_at     :datetime
#  name        :string
#  notes       :text
#  starts_at   :datetime
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  category_id :uuid             not null
#  parent_id   :uuid
#
# Indexes
#
#  index_calendar_events_on_category_id            (category_id)
#  index_calendar_events_on_parent_id              (parent_id)
#  index_calendar_events_on_starts_at_and_ends_at  (starts_at,ends_at)
#
# Foreign Keys
#
#  fk_rails_...  (category_id => categories.id)
#  fk_rails_...  (parent_id => calendar_events.id)
#
class Calendar::Event < ApplicationRecord
  include PgSearchable

  pg_search_config(against: [:name, :starts_at, :ends_at])

  resourcify

  belongs_to :parent, class_name: "Calendar::Event", optional: true
  belongs_to :category, optional: true

  has_many :children,
    class_name: "Calendar::Event",
    foreign_key: :parent_id,
    inverse_of: :parent,
    dependent: :destroy
  has_many :recurring_patterns,
    class_name: "Calendar::RecurringPattern",
    foreign_key: "calendar_event_id",
    inverse_of: :calendar_event,
    dependent: :destroy
  has_many :event_exceptions,
    class_name: "Calendar::EventException",
    foreign_key: "calendar_event_id",
    inverse_of: :calendar_event,
    dependent: :destroy
  has_many :event_participants,
    foreign_key: :calendar_event_id,
    dependent: :destroy,
    inverse_of: :calendar_event
  has_many :clients,
    through: :event_participants,
    source: :participant,
    source_type: "Client"
  has_many :households,
    through: :event_participants,
    source: :participant,
    source_type: "Household"

  has_one :shift,
    foreign_key: "calendar_event_id",
    inverse_of: :calendar_event,
    dependent: :destroy

  has_one :event_detail,
  foreign_key: "calendar_event_id",
  inverse_of: :calendar_event,
  dependent: :destroy

  before_validation :sanitize_all_day_times
  before_validation :set_shift_category_when_shift_present
  before_destroy :prevent_destroy_when_clocked, prepend: true
  before_destroy :prevent_destroy_when_pay_period_finalized, prepend: true
  after_commit :invalidate_shift_approvals_on_time_change, on: :update

  validates :starts_at, presence: true
  validates :ends_at, presence: true

  validate :starts_at_before_ends_at
  validate :has_name_or_shift
  validate :shifts_cannot_recur
  validate :shifts_cannot_be_all_day
  validate :pay_period_allows_mutation
  validate :requirement_gates_for_schedule
  validate :assignee_eligible_for_schedule
  validate :shift_clients_share_household

  accepts_nested_attributes_for :shift
  accepts_nested_attributes_for :event_participants
  accepts_nested_attributes_for :recurring_patterns

  def master_id
    id
  end

  def occurrence_starts_at
    starts_at
  end

  def recurring?
    false
  end

  def occurrences_in(range_start, range_end)
    Calendar::Recurring::ExpandOccurrences.call(
      event: self,
      range_start: range_start,
      range_end: range_end,
    )
  end

  def self.occurrences_in(events, range_start:, range_end:)
    Calendar::Recurring::ExpandOccurrences.for_events(
      events: events,
      range_start: range_start,
      range_end: range_end,
    )
  end

  def self.schedule_occurrences_in(events, range_start:, range_end:)
    occurrences_in(events, range_start: range_start, range_end: range_end).map do |occurrence|
      Calendar::ScheduleOccurrence.new(occurrence.event, occurrence)
    end
  end

  scope :includes_associated, -> { includes([:category, { shift: [:service_type, :shift_notes, { employee: [:person] }] }]) }

  scope :before, ->(time) { where(starts_at: ...time) }
  scope :after, ->(time) { where("ends_at > ?", time) }
  scope :between, ->(start_time, end_time) {
    where("(starts_at < ? AND ends_at > ?) OR (all_day = TRUE AND starts_at < ? AND ends_at > ?)", end_time, start_time, end_time, start_time)
  }
  scope :all_day, ->{ where(all_day: true) }
  scope :schedule_masters, -> { where(parent_id: nil) }

  scope :for_schedule_range, ->(range_start, range_end) {
    non_recurring_ids = schedule_masters
      .left_outer_joins(:recurring_patterns)
      .where(calendar_recurring_patterns: { id: nil })
      .where(
        <<~SQL.squish,
          (calendar_events.starts_at < :range_end AND calendar_events.ends_at > :range_start)
          OR (calendar_events.all_day = TRUE AND calendar_events.starts_at < :range_end AND calendar_events.ends_at > :range_start)
        SQL
        range_start: range_start,
        range_end: range_end,
      )
      .reselect("calendar_events.id")

    recurring_ids = schedule_masters
      .joins(:recurring_patterns)
      .where(calendar_events: { starts_at: ...range_end })
      .where(
        "calendar_recurring_patterns.end_date IS NULL OR calendar_recurring_patterns.end_date >= ?",
        range_start.to_date,
      )
      .reselect("calendar_events.id")

    where(id: non_recurring_ids).or(where(id: recurring_ids))
  }

  scope :with_coverage_association_preloads, -> {
    includes([
      :recurring_patterns,
      :event_exceptions,
      :event_participants,
      :clients,
      :category,
      { shift: :service_type },
    ])
  }

  scope :with_schedule_association_preloads, -> {
    includes([
      :recurring_patterns,
      :event_exceptions,
      :event_participants,
      :category,
      {
        clients: [
          :calendar_customization,
          { person: [:employee, :client, :user] },
        ],
        shift: [
          :service_type,
          :shift_notes,
          {
            employee: [
              :person,
              :job_title,
              :calendar_customization,
              { person: { contact: { addresses: :category, emails: :category, phones: :category } } },
            ],
            support_contact: { person: :contact },
          },
        ],
      },
    ])
  }

  private

  def starts_at_before_ends_at
    return if starts_at.blank? || ends_at.blank?

    if starts_at >= ends_at
      errors.add(:ends_at, "End time must be after start time")
    end
  end

  def has_name_or_shift # rubocop:disable Naming/PredicatePrefix
    return unless name.blank? && shift.blank?

    errors.add(:name, "Event must have a title when it's not an employee shift")
  end

  def shifts_cannot_recur
    return if shift.blank?

    active_patterns = recurring_patterns.reject(&:marked_for_destruction?)
    return if active_patterns.empty?

    errors.add(:base, :shifts_cannot_recur)
  end

  def shifts_cannot_be_all_day
    return if shift.blank?
    return unless all_day

    errors.add(:all_day, :shifts_cannot_be_all_day)
  end

  def pay_period_allows_mutation
    return if starts_at.blank?
    return if shift.blank?
    return unless mutation_locked?(starts_at)

    errors.add(:base, I18n.t("pay_periods.finalized_locked"))
  end

  def prevent_destroy_when_pay_period_finalized
    return if shift.blank?

    lock_at = starts_at.presence || shift.timesheet&.pay_period&.starts_at
    return if lock_at.blank?
    return unless mutation_locked?(lock_at)

    errors.add(:base, I18n.t("pay_periods.finalized_locked"))
    throw :abort
  end

  def prevent_destroy_when_clocked
    return if shift&.clock_entry.blank?

    errors.add(:base, I18n.t("shifts.errors.clocked_delete"))
    throw :abort
  end

  def mutation_locked?(at)
    PayPeriod.finalized_covering?(at)
  end

  def set_shift_category_when_shift_present
    return if category_id.present? || shift.blank?

    self.category_id = Category.type("Calendar::Event").find_by!(name: "Shift").id
  end

  def sanitize_all_day_times
    return if shift.present?
    return unless all_day && starts_at.present?

    self.starts_at = starts_at.beginning_of_day

    self.ends_at = if ends_at.blank? || ends_at.to_date == starts_at.to_date
                     starts_at.end_of_day
                   else
                     ends_at.end_of_day
                   end
  end

  def invalidate_shift_approvals_on_time_change
    return unless saved_change_to_starts_at? || saved_change_to_ends_at?

    changed_shift = Shift.find_by(calendar_event_id: id)
    return if changed_shift.blank?

    changed_shift.invalidate_approvals!
    PayPeriod.invalidate_calculations_between!(starts_at_before_last_save, ends_at_before_last_save)
  end

  def assignee_eligible_for_schedule
    shift_record = shift
    return if shift_record.blank?

    error_key = Shifts::AssigneeEligibility.error_key(shift_record)
    return if error_key.nil?

    errors.add(:base, I18n.t(error_key))
  end

  def shift_clients_share_household
    return if shift.blank? || starts_at.blank?

    client_ids = event_participants
      .reject(&:marked_for_destruction?)
      .select { |row| row.participant_type == "Client" }
      .map { |row| row.participant_id.to_s }
      .uniq
    return if client_ids.size < 2

    day = starts_at.to_date
    shared = HouseholdsClient
      .overlapping(day, day)
      .where(client_id: client_ids)
      .group(:household_id)
      .having("COUNT(DISTINCT client_id) = ?", client_ids.size)
      .exists?
    return if shared

    errors.add(:base, I18n.t("shifts.errors.clients_not_in_household"))
  end

  def requirement_gates_for_schedule
    employee = shift&.employee
    return if employee.blank?

    client_participants = event_participants.select { |row| row.participant_type == "Client" }
    return if client_participants.empty?

    client_participants.each do |row|
      client = row.participant
      next if client.blank?

      gate = Requirement::ClientScheduleGate.call(employee: employee, client: client)
      next if gate.allowed?

      errors.add(
        :base,
        I18n.t(
          "requirements.gates.client_schedule_blocked",
          employee: employee.name,
          client: client.name,
          names: gate.unmet_names.to_sentence,
        ),
      )
    end
  end

end
