# frozen_string_literal: true

class Settings::UsersController < ApplicationController
  # @route GET /settings/user/appearance (settings_user_appearance)
  def appearance
    authorize current_user, :show?

    render inertia: "Settings/User/Appearance"
  end

  # @route GET /settings/user/security (settings_user_security)
  def security
    authorize current_user, :show?

    render inertia: "Settings/User/Security", props: {
      webauthn_credentials: -> { WebauthnCredentialSerializer.many(current_user.webauthn_credentials.order(:created_at)) },
      totp_enrolled: -> { current_user.totp_credential&.confirmed? == true },
      recovery_codes_remaining: -> { current_user.two_factor_recovery_codes.unused.count },
      two_factor_required: -> { Setting.two_factor_required },
      two_factor_enforcement: -> { Auth::TwoFactor.enforcement(current_user) },
      force_password_reset: -> { current_user.force_password_reset? },
    }
  end

  # @route GET /settings/user/sessions (settings_user_sessions)
  def sessions
    authorize current_user, :show?

    current_session = current_user_session
    sessions = current_user.user_sessions.active.order(last_seen_at: :desc)
    events = current_user.authentication_events.order(created_at: :desc).limit(50)

    render inertia: "Settings/User/Sessions", props: {
      sessions: -> {
        sessions.map { |row|
          UserSessionSerializer.one(row, current_session_id: current_session&.id)
        }
      },
      authentication_events: -> { AuthenticationEventSerializer.many(events) },
    }
  end
end
