# frozen_string_literal: true

class Settings::SecuritiesController < ApplicationController
  # @route GET /settings/security/authentication (settings_security_authentication)
  def authentication
    authorize :admin_security, :show?

    render inertia: "Settings/Security/Authentication", props: {
      security: -> {
        {
          two_factor_required: Setting.two_factor_required,
        }
      },
    }
  end

  # @route PUT /settings/security/authentication (settings_security_authentication)
  # @route PATCH /settings/security/authentication (settings_security_authentication)
  def update_authentication
    authorize :admin_security, :update?

    Setting.two_factor_required = ActiveModel::Type::Boolean.new.cast(params[:two_factor_required])
    redirect_back_or_to settings_security_authentication_path, notice: I18n.t("authentication.security_settings_updated")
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
end
