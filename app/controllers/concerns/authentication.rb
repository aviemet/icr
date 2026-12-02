require "active_support/concern"

module Authentication
  extend ActiveSupport::Concern

  included do
    before_action :authenticate_user!, unless: :devise_controller?
    before_action :enforce_registered_session!, unless: :devise_controller?
    before_action :enforce_force_password_reset!, unless: :devise_controller?
    before_action :enforce_two_factor_enrollment!, unless: :devise_controller?
  end

  private

  def after_sign_in_path_for(resource)
    return settings_edit_force_password_path if resource.force_password_reset?
    return settings_user_security_path if resource.must_enroll_two_factor?

    stored_location_for(resource) || root_path
  end

  def after_sign_out_path_for(_resource_or_scope)
    new_user_session_path
  end

  def enforce_registered_session!
    return unless user_signed_in?
    return if devise_controller?

    session_owner = respond_to?(:true_user, true) ? (true_user || current_user) : current_user
    status = Auth::SessionRegistry.enforce!(
      user: session_owner,
      warden_session: session,
      request: request,
    )
    return if status == :ok

    sign_out(session_owner)
    redirect_to new_user_session_path, alert: I18n.t("authentication.session_revoked")
  end

  def enforce_force_password_reset!
    return unless user_signed_in?
    return unless current_user.force_password_reset?
    return if force_password_reset_allowed?

    redirect_to settings_edit_force_password_path
  end

  def enforce_two_factor_enrollment!
    return unless user_signed_in?
    return unless current_user.must_enroll_two_factor?
    return if two_factor_enrollment_allowed?

    redirect_to settings_user_security_path, alert: I18n.t("authentication.two_factor_enrollment_required")
  end

  def force_password_reset_allowed?
    controller_path.in?(%w[settings/force_passwords users/sessions settings/users settings/passwords])
  end

  def two_factor_enrollment_allowed?
    controller_path.in?(%w[
      settings/users
      settings/totp_credentials
      settings/webauthn_credentials
      settings/recovery_codes
      settings/passwords
      settings/force_passwords
      users/sessions
    ])
  end

  def current_user_session
    return unless user_signed_in?

    @current_user_session ||= Auth::SessionRegistry.current(session)
  end
end
