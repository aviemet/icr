# frozen_string_literal: true

class Users::SessionsController < Devise::SessionsController
  before_action :configure_sign_in_params, only: [:create]

  # @route GET /login (new_user_session)
  def new
    render inertia: "Devise/Login", props: {
      login_step: session.delete(:login_step) || "credentials",
      pending_email: session[:pending_login_email],
      two_factor_methods: session[:pending_two_factor_methods] || [],
    }
  end

  # @route POST /login (user_session)
  def create
    self.resource = warden.authenticate(auth_options)
    unless resource
      email = sign_in_params[:email].to_s
      user = User.find_by(email: email) if email.present?
      if user
        AuthenticationEvent.record!(
          user: user,
          event: "sign_in_failure",
          request: request,
          metadata: { method: "password" },
        )
      end
      redirect_to new_user_session_path,
        alert: I18n.t("devise.failure.invalid", authentication_keys: "Email")
      return
    end

    if Auth::TwoFactor.challenge_needed_after_password?(resource)
      warden.logout(resource_name)
      stash_pending_login!(resource, methods: pending_two_factor_methods_for(resource))
      redirect_to new_user_session_path
      return
    end

    complete_sign_in!(resource)
  end

  # @route POST /login/two_factor (two_factor_user_session)
  def two_factor
    user = pending_login_user
    if user.blank?
      redirect_to new_user_session_path, alert: I18n.t("authentication.login_expired")
      return
    end

    if verify_two_factor!(user)
      clear_pending_login!
      AuthenticationEvent.record!(
        user: user,
        event: "two_factor_challenge_success",
        request: request,
      )
      complete_sign_in!(user)
    else
      AuthenticationEvent.record!(
        user: user,
        event: "two_factor_challenge_failure",
        request: request,
      )
      session[:login_step] = "two_factor"
      session[:pending_two_factor_methods] = pending_two_factor_methods_for(user)
      redirect_to new_user_session_path, alert: I18n.t("authentication.two_factor_invalid")
    end
  end

  # @route GET /logout (destroy_user_session)
  def destroy
    if user_signed_in?
      Auth::SessionRegistry.revoke_current!(
        user: current_user,
        warden_session: session,
        request: request,
        reason: "sign_out",
      )
    end
    stop_acts_as!
    Devise.sign_out_all_scopes ? sign_out : sign_out(resource_name)
    yield if block_given?
    respond_to_on_destroy
  end

  protected

  def configure_sign_in_params
    devise_parameter_sanitizer.permit(:sign_in, keys: [:email, :password, :remember_me])
  end

  def complete_sign_in!(user)
    sign_in(resource_name, user)
    Auth::SessionRegistry.start!(user: user, request: request, warden_session: session)
    redirect_to after_sign_in_path_for(user)
  end

  def stash_pending_login!(user, methods:)
    session[:pending_login_user_id] = user.id
    session[:pending_login_email] = user.email
    session[:login_step] = "two_factor"
    session[:pending_two_factor_methods] = methods
  end

  def clear_pending_login!
    session.delete(:pending_login_user_id)
    session.delete(:pending_login_email)
    session.delete(:login_step)
    session.delete(:pending_two_factor_methods)
  end

  def pending_login_user
    id = session[:pending_login_user_id]
    User.find_by(id: id) if id.present?
  end

  def pending_two_factor_methods_for(user)
    methods = []
    methods << "totp" if user.totp_credential&.confirmed?
    methods << "webauthn" if user.webauthn_credentials.second_factor.exists?
    methods << "recovery" if user.two_factor_recovery_codes.unused.exists?
    methods = %w[totp webauthn recovery] if methods.empty? && Auth::TwoFactor.site_requires_enrollment?
    methods
  end

  def verify_two_factor!(user)
    code = params[:otp_attempt].presence || params.dig(:user, :otp_attempt)
    recovery = params[:recovery_code].presence || params.dig(:user, :recovery_code)

    if recovery.present?
      return TwoFactorRecoveryCode.consume!(user, recovery)
    end

    if code.present? && user.totp_credential&.confirmed?
      return user.totp_credential.valid_code?(code)
    end

    false
  end
end
