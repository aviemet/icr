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
class OnCall::LogEntrySerializer < OnCall::LogEntryListSerializer
  attributes(
    summary: { type: :string },
    action_taken: { type: :string, optional: true },
    on_call_period_id: { type: :string },
  )

  type :string
  def updated_at
    @object.updated_at&.iso8601
  end
end
