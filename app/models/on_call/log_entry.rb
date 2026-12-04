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
#  client_id          :uuid
#  incident_report_id :uuid
#  on_call_period_id  :uuid             not null
#
# Indexes
#
#  index_on_call_log_entries_on_client_id           (client_id)
#  index_on_call_log_entries_on_incident_report_id  (incident_report_id)
#  index_on_call_log_entries_on_on_call_period_id   (on_call_period_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (incident_report_id => incident_reports.id)
#  fk_rails_...  (on_call_period_id => on_call_periods.id)
#
class OnCall::LogEntry < ApplicationRecord
  self.table_name = "on_call_log_entries"

  encrypts :summary
  encrypts :action_taken

  resourcify

  belongs_to :on_call_period, class_name: "OnCall::Period", optional: true
  belongs_to :client, optional: true
  belongs_to :incident_report, optional: true

  before_validation :assign_on_call_period, if: -> { new_record? || will_save_change_to_occurred_at? }

  validates :occurred_at, :caller_name, :summary, presence: true
  validates :on_call_period, presence: { message: :no_holder }
  validate :occurred_at_not_in_future

  scope :includes_associated, -> { includes(:client, :incident_report, on_call_period: { employee: :person }) }
  scope :newest_first, -> { order(occurred_at: :desc, created_at: :desc) }

  def escalated?
    incident_report_id.present?
  end

  private

  def assign_on_call_period
    self.on_call_period = occurred_at.present? ? OnCall::Period.holder_at(occurred_at) : nil
  end

  def occurred_at_not_in_future
    return if occurred_at.blank? || occurred_at <= Time.current

    errors.add(:occurred_at, "cannot be in the future")
  end
end
