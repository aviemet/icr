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
class SensitiveAccessEventSerializer < ApplicationSerializer
  attributes(
    :id,
    :action,
    :record_type,
    :record_id,
    :ip,
    :user_agent,
    :metadata,
    :created_at,
  )
end
