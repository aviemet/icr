# frozen_string_literal: true

class Users::WebauthnSessionsController < ApplicationController
  skip_before_action :authenticate_user!
  skip_before_action :enforce_registered_session!
  skip_before_action :enforce_force_password_reset!
  skip_before_action :enforce_two_factor_enrollment!

  # @route POST /login/webauthn/options (webauthn_options_user_session)
  def options
    rp = Auth::WebauthnConfig.relying_party
    allow = WebauthnCredential.primary.pluck(:external_id)
    options = rp.options_for_authentication(
      allow: allow,
      user_verification: "preferred",
    )
    session[:webauthn_authentication] = { challenge: options.challenge }
    render json: options.as_json
  end

  # @route POST /login/webauthn (webauthn_user_session)
  def create
    stored = session.delete(:webauthn_authentication)
    if stored.blank?
      redirect_to new_user_session_path, alert: I18n.t("authentication.webauthn_expired")
      return
    end

    credential_params = params.require(:credential).permit!.to_h
    external_id = credential_params["id"]
    stored_credential = WebauthnCredential.primary.find_by(external_id: external_id)
    if stored_credential.blank?
      redirect_to new_user_session_path, alert: I18n.t("authentication.webauthn_invalid")
      return
    end

    rp = Auth::WebauthnConfig.relying_party
    verified = rp.verify_authentication(
      credential_params,
      stored["challenge"],
      public_key: stored_credential.public_key,
      sign_count: stored_credential.sign_count,
    )
    stored_credential.update!(sign_count: verified.sign_count)

    user = stored_credential.user
    AuthenticationEvent.record!(user: user, event: "passkey_sign_in", request: request)

    if Auth::TwoFactor.challenge_needed_after_passkey?(user, credential: stored_credential)
      session[:pending_login_user_id] = user.id
      session[:pending_login_email] = user.email
      session[:login_step] = "two_factor"
      session[:pending_two_factor_methods] = %w[totp webauthn recovery].select { |method|
        case method
        when "totp" then user.totp_credential&.confirmed?
        when "webauthn" then user.webauthn_credentials.second_factor.exists?
        when "recovery" then user.two_factor_recovery_codes.unused.exists?
        end
      }
      redirect_to new_user_session_path
      return
    end

    sign_in(:user, user)
    Auth::SessionRegistry.start!(user: user, request: request, warden_session: session)
    redirect_to after_sign_in_path_for(user)
  rescue WebAuthn::Error => e
    redirect_to new_user_session_path, alert: e.message
  end
end
