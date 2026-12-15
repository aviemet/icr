# frozen_string_literal: true

class Settings::TotpCredentialsController < ApplicationController
  # @route POST /settings/user/totp (settings_user_totp)
  def create
    authorize current_user, :update?

    secret = ROTP::Base32.random
    credential = current_user.totp_credential || current_user.build_totp_credential
    credential.secret = secret
    credential.confirmed_at = nil
    credential.save!

    uri = credential.provisioning_uri(
      account_name: current_user.email,
      issuer: Setting.company_name.presence || "FeroCare",
    )
    png = RQRCode::QRCode.new(uri).as_png(size: 240)
    qr = "data:image/png;base64,#{Base64.strict_encode64(png.to_s)}"

    render json: {
      secret: secret,
      otpauth_uri: uri,
      qr_data_url: qr,
    }
  end

  # @route POST /settings/user/totp/confirm (confirm_settings_user_totp)
  def confirm
    authorize current_user, :update?

    credential = current_user.totp_credential
    if credential.blank? || !credential.valid_code?(params.require(:otp_attempt))
      redirect_back_or_to settings_user_security_path, alert: I18n.t("authentication.two_factor_invalid")
      return
    end

    credential.update!(confirmed_at: Time.current)
    codes = TwoFactorRecoveryCode.generate_for!(current_user)
    AuthenticationEvent.record!(user: current_user, event: "two_factor_enrolled", request: request, metadata: { method: "totp" })
    AuthenticationEvent.record!(user: current_user, event: "recovery_codes_regenerated", request: request)

    redirect_back_or_to settings_user_security_path, notice: I18n.t("authentication.totp_enrolled"),
      inertia: { recovery_codes: codes }
  end

  # @route DELETE /settings/user/totp (settings_user_totp)
  def destroy
    authorize current_user, :update?

    current_user.totp_credential&.destroy!
    AuthenticationEvent.record!(user: current_user, event: "two_factor_cleared", request: request, metadata: { method: "totp" })
    redirect_back_or_to settings_user_security_path, notice: I18n.t("authentication.totp_removed")
  end
end
