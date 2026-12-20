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
class AuthenticationEvent < ApplicationRecord
  EVENTS = %w[
    sign_in
    sign_out
    sign_in_failure
    password_change
    password_reset
    password_set_by_admin
    force_password_reset_enabled
    force_password_reset_cleared
    passkey_enrolled
    passkey_removed
    passkey_sign_in
    two_factor_enrolled
    two_factor_cleared
    two_factor_grace_restarted
    two_factor_challenge_success
    two_factor_challenge_failure
    recovery_codes_regenerated
    magic_link_requested
    magic_link_consumed
    invitation_accepted
    session_revoked
    step_up_success
    step_up_failure
    witness_verified
    witness_failure
  ].freeze

  belongs_to :user
  belongs_to :user_session, optional: true

  validates :event, presence: true, inclusion: { in: EVENTS }

  def self.record!(user:, event:, request:, user_session: nil, metadata: {})
    create!(
      user: user,
      user_session: user_session,
      event: event.to_s,
      ip: request&.remote_ip,
      user_agent: request&.user_agent.to_s.truncate(512),
      metadata: metadata || {},
    )
  end
end
