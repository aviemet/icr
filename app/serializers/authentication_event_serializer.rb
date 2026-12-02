# frozen_string_literal: true

# == Schema Information
#
# Table name: authentication_events
#
#  id              :uuid             not null, primary key
#  event           :string           not null
#  ip              :string
#  metadata        :jsonb            not null
#  user_agent      :string
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  user_id         :uuid             not null
#  user_session_id :uuid
#
# Indexes
#
#  index_authentication_events_on_event                   (event)
#  index_authentication_events_on_user_id                 (user_id)
#  index_authentication_events_on_user_id_and_created_at  (user_id,created_at)
#  index_authentication_events_on_user_session_id         (user_session_id)
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id)
#  fk_rails_...  (user_session_id => user_sessions.id)
#
class AuthenticationEventSerializer < ApplicationSerializer
  attributes(
    :id,
    :event,
    :ip,
    :user_agent,
    :metadata,
    :created_at,
  )
end
