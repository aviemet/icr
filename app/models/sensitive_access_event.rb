# == Schema Information
#
# Table name: sensitive_access_events
#
#  id          :uuid             not null, primary key
#  action      :string           not null
#  ip          :string
#  metadata    :jsonb            not null
#  record_type :string           not null
#  user_agent  :string
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  record_id   :uuid             not null
#  user_id     :uuid             not null
#
# Indexes
#
#  index_sensitive_access_events_on_action                     (action)
#  index_sensitive_access_events_on_record_type_and_record_id  (record_type,record_id)
#  index_sensitive_access_events_on_user_id                    (user_id)
#  index_sensitive_access_events_on_user_id_and_created_at     (user_id,created_at)
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id)
#
class SensitiveAccessEvent < ApplicationRecord
  ACTIONS = %w[
    client_show
    document_download
    on_call_log_entry_show
    report_download
    incident_report_sir_export
    shift_note_show
    mar_show
    mar_export
  ].freeze

  belongs_to :user

  validates :action, presence: true, inclusion: { in: ACTIONS }
  validates :record_type, presence: true
  validates :record_id, presence: true

  def self.record!(user:, action:, record:, request:, metadata: {})
    create!(
      user: user,
      action: action.to_s,
      record_type: record.class.base_class.name,
      record_id: record.id,
      ip: request&.remote_ip,
      user_agent: request&.user_agent.to_s.truncate(512),
      metadata: metadata || {},
    )
  end
end
