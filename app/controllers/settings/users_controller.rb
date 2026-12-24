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

  # @route GET /settings/user/notifications (settings_user_notifications)
  def notifications
    authorize current_user, :show?

    render inertia: "Settings/User/Notifications", props: {
      rules: -> { NotificationRules::IndexSerializer.many(user_adjustable_rules) },
      received_channels: -> { received_channels_by_key },
    }
  end

  # @route PATCH /settings/user/notifications (settings_user_notifications)
  # @route PUT /settings/user/notifications (settings_user_notifications)
  def update_notifications
    authorize current_user, :update?

    adjustable_keys = user_adjustable_rules.map(&:key)
    Notifications::UpdatePreferences.call(
      user: current_user,
      received_channels_by_key: notification_preference_params.to_h.slice(*adjustable_keys),
    )
    redirect_to settings_user_notifications_path, notice: t("settings.notices.updated")
  rescue ActiveRecord::RecordInvalid => e
    redirect_to settings_user_notifications_path, alert: t("settings.errors.update_failed"),
      inertia: { errors: e.record.errors.to_hash }
  end

  private

  def user_adjustable_rules
    @user_adjustable_rules ||= Notifications::Catalog.visible_keys(current_user)
      .map { |key| NotificationRule.for(key) }
      .select { |rule| rule.enabled? && rule.offered_channels.intersect?(Notifications::Catalog::USER_MUTABLE_CHANNELS) }
  end

  def received_channels_by_key
    muted_by_key = current_user.notification_preferences.pluck(:rule_key, :muted_channels).to_h
    user_adjustable_rules.to_h { |rule|
      [rule.key, (rule.offered_channels & Notifications::Catalog::USER_MUTABLE_CHANNELS) - Array(muted_by_key[rule.key])]
    }
  end

  def notification_preference_params
    params.expect(received_channels: Notifications::Catalog.rule_keys.index_with { [] })
  end
end
