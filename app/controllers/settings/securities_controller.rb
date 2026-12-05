# frozen_string_literal: true

class Settings::SecuritiesController < ApplicationController
  include SettingsAccess

  strong_params :settings, permit: [:two_factor_required, :two_factor_grace_days]

  # @route GET /settings/security/authentication (settings_security_authentication)
  def authentication
    authorize :admin_security, :show?

    render inertia: "Settings/Security/Authentication", props: {
      security: -> {
        {
          two_factor_required: Setting.two_factor_required,
          two_factor_grace_days: Setting.two_factor_grace_days,
          current_user_two_factor_enrolled: current_user.two_factor_enrolled?,
        }
      },
      can_update: -> { policy(:admin_security).update? },
    }
  end

  # @route PUT /settings/security/authentication (settings_security_authentication)
  # @route PATCH /settings/security/authentication (settings_security_authentication)
  def update_authentication
    authorize :admin_security, :update?

    if enabling_enforcement_without_enrollment?
      redirect_back_or_to settings_security_authentication_path, alert: I18n.t("authentication.two_factor_enroll_before_enforcing")
      return
    end

    apply_two_factor_settings
    redirect_back_or_to settings_security_authentication_path, notice: I18n.t("authentication.security_settings_updated")
  rescue ActiveRecord::RecordInvalid => e
    Setting.clear_cache
    redirect_back_or_to settings_security_authentication_path, alert: e.record.errors.full_messages.to_sentence
  end

  # @route GET /settings/security/audit (settings_security_audit)
  def audit
    authorize :admin_security, :show?

    events = AuthenticationEvent.includes(:user).order(created_at: :desc).limit(100)
    access_events = SensitiveAccessEvent.includes(:user).order(created_at: :desc).limit(100)

    render inertia: "Settings/Security/Audit", props: {
      authentication_events: -> {
        events.map { |event|
          AuthenticationEventSerializer.one(event).merge(
            user_email: event.user.email,
            user_id: event.user_id,
          )
        }
      },
      sensitive_access_events: -> {
        access_events.map { |event|
          SensitiveAccessEventSerializer.one(event).merge(
            user_email: event.user.email,
            user_id: event.user_id,
          )
        }
      },
    }
  end

  private

  def enabling_enforcement_without_enrollment?
    return false unless settings_params.key?(:two_factor_required)

    ActiveModel::Type::Boolean.new.cast(settings_params[:two_factor_required]) &&
      !Setting.two_factor_required &&
      !current_user.two_factor_enrolled?
  end

  def apply_two_factor_settings
    ActiveRecord::Base.transaction do
      Setting.two_factor_grace_days = settings_params[:two_factor_grace_days].to_i if settings_params.key?(:two_factor_grace_days)
      apply_two_factor_required if settings_params.key?(:two_factor_required)
    end
  end

  def apply_two_factor_required
    enabling = ActiveModel::Type::Boolean.new.cast(settings_params[:two_factor_required])
    newly_enabled = enabling && !Setting.two_factor_required
    Setting.two_factor_required = enabling
    Auth::TwoFactor.reset_all_grace! if newly_enabled
  end
end
