# frozen_string_literal: true

class Settings::WebauthnCredentialsController < ApplicationController
  strong_params :webauthn_credential, permit: [:nickname]

  # @route POST /settings/user/webauthn/options (options_settings_user_webauthn_index)
  def options
    authorize current_user, :update?

    usage = params.expect(:usage).presence_in(%w[primary second_factor]) || "primary"
    rp = Auth::WebauthnConfig.relying_party
    options = rp.options_for_registration(
      user: {
        id: current_user.id.delete("-"),
        name: current_user.email,
        display_name: current_user.person&.name.presence || current_user.email,
      },
      authenticator_selection: {
        resident_key: usage == "primary" ? "preferred" : "discouraged",
        user_verification: "preferred",
        authenticator_attachment: usage == "primary" ? "platform" : nil,
      },
      exclude: current_user.webauthn_credentials.pluck(:external_id),
    )
    session[:webauthn_registration] = {
      challenge: options.challenge,
      usage: usage,
    }
    render json: options.as_json
  end

  # @route POST /settings/user/webauthn (settings_user_webauthn_index)
  def create
    authorize current_user, :update?

    registration = session.delete(:webauthn_registration)
    if registration.blank?
      redirect_back_or_to settings_user_security_path, alert: I18n.t("authentication.webauthn_expired")
      return
    end

    rp = Auth::WebauthnConfig.relying_party
    webauthn_credential = rp.verify_registration(
      params.require(:credential).permit!.to_h,
      registration["challenge"],
    )

    usage = registration["usage"]
    authenticator_type = usage == "primary" ? "platform" : "cross_platform"

    current_user.webauthn_credentials.create!(
      external_id: webauthn_credential.id,
      public_key: webauthn_credential.public_key,
      sign_count: webauthn_credential.sign_count,
      nickname: webauthn_nickname_param || default_nickname(usage),
      authenticator_type: authenticator_type,
      usage: usage,
    )

    if usage == "second_factor" && current_user.two_factor_recovery_codes.unused.none?
      TwoFactorRecoveryCode.generate_for!(current_user)
      AuthenticationEvent.record!(user: current_user, event: "recovery_codes_regenerated", request: request)
    end

    event = usage == "primary" ? "passkey_enrolled" : "two_factor_enrolled"
    AuthenticationEvent.record!(user: current_user, event: event, request: request, metadata: { usage: usage })
    redirect_back_or_to settings_user_security_path, notice: I18n.t("authentication.webauthn_enrolled")
  rescue WebAuthn::Error => e
    redirect_back_or_to settings_user_security_path, alert: e.message
  end

  # @route DELETE /settings/user/webauthn/:id (settings_user_webauthn)
  def destroy
    authorize current_user, :update?

    credential = current_user.webauthn_credentials.find(params.expect(:id))
    usage = credential.usage
    credential.destroy!
    event = usage == "primary" ? "passkey_removed" : "two_factor_cleared"
    AuthenticationEvent.record!(user: current_user, event: event, request: request, metadata: { usage: usage })
    redirect_back_or_to settings_user_security_path, notice: I18n.t("authentication.webauthn_removed")
  end

  private

  def webauthn_nickname_param
    return unless params.key?(:webauthn_credential)

    webauthn_credential_params[:nickname].presence
  end

  def default_nickname(usage)
    usage == "primary" ? "Passkey" : "Security key"
  end
end
