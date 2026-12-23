# == Schema Information
#
# Table name: on_call_log_entries
#
#  id                 :uuid             not null, primary key
#  action_taken       :text
#  caller_name        :string           not null
#  occurred_at        :datetime         not null
#  summary            :text             not null
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  caller_employee_id :uuid
#  incident_report_id :uuid
#  on_call_period_id  :uuid             not null
#
# Indexes
#
#  index_on_call_log_entries_on_caller_employee_id  (caller_employee_id)
#  index_on_call_log_entries_on_incident_report_id  (incident_report_id)
#  index_on_call_log_entries_on_on_call_period_id   (on_call_period_id)
#
# Foreign Keys
#
#  fk_rails_...  (caller_employee_id => employees.id)
#  fk_rails_...  (incident_report_id => incident_reports.id)
#  fk_rails_...  (on_call_period_id => on_call_periods.id)
#
class OnCall::LogEntry < ApplicationRecord
  self.table_name = "on_call_log_entries"

  include PgSearchable

  encrypts :summary
  encrypts :action_taken

  resourcify

  belongs_to :on_call_period, class_name: "OnCall::Period", optional: true
  belongs_to :incident_report, optional: true
  belongs_to :caller_employee, class_name: "Employee", optional: true

  has_many :log_entry_clients,
    class_name: "OnCall::LogEntryClient",
    foreign_key: :on_call_log_entry_id,
    dependent: :destroy,
    inverse_of: :on_call_log_entry
  has_many :clients, through: :log_entry_clients

  before_validation :assign_caller_from_employee
  before_validation :assign_on_call_period, if: -> { new_record? || will_save_change_to_occurred_at? }

  validates :occurred_at, :caller_name, :summary, presence: true
  validates :on_call_period, presence: { message: :no_holder }
  validate :occurred_at_not_in_future
  validate :summary_has_text

  pg_search_config(against: [:caller_name])

  scope :includes_associated, -> {
    includes(
      :incident_report,
      { clients: :person },
      { caller_employee: :person },
      { on_call_period: { employee: :person } },
    )
  }

  scope :includes_index, -> {
    includes(
      { clients: :person },
      { on_call_period: { employee: :person } },
    )
  }
  scope :newest_first, -> { order(occurred_at: :desc, created_at: :desc) }

  def escalated?
    incident_report_id.present?
  end

  private

  def assign_caller_from_employee
    return if caller_employee.blank?

    self.caller_name = caller_employee.person.name
  end

  def assign_on_call_period
    self.on_call_period = occurred_at.present? ? OnCall::Period.holder_at(occurred_at) : nil
  end

  def occurred_at_not_in_future
    return if occurred_at.blank? || occurred_at <= Time.current

    errors.add(:occurred_at, "cannot be in the future")
  end

  def summary_has_text
    return if summary.blank?

    text = ActionController::Base.helpers.strip_tags(summary).gsub("\u00A0", " ").strip
    errors.add(:summary, :blank) if text.blank?
  end
end
