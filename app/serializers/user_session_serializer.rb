# frozen_string_literal: true

# == Schema Information
#
# Table name: user_sessions
#
#  id             :uuid             not null, primary key
#  device_label   :string
#  ip             :string
#  last_seen_at   :datetime         not null
#  revoked_at     :datetime
#  revoked_reason :string
#  token_digest   :string           not null
#  user_agent     :string
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  user_id        :uuid             not null
#
# Indexes
#
#  index_user_sessions_on_token_digest            (token_digest) UNIQUE
#  index_user_sessions_on_user_id                 (user_id)
#  index_user_sessions_on_user_id_and_revoked_at  (user_id,revoked_at)
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id)
#
class UserSessionSerializer < ApplicationSerializer
  attributes(
    :id,
    :ip,
    :user_agent,
    :device_label,
    :last_seen_at,
    :created_at,
    :revoked_at,
    :revoked_reason,
  )

  type :boolean
  def current # rubocop:disable Naming/PredicateMethod
    current_session_id = options.is_a?(Hash) ? options[:current_session_id] : nil
    current_session_id.present? && @object.id.to_s == current_session_id.to_s
  end
end
