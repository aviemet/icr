# frozen_string_literal: true

class Settings::RecoveryCodesController < ApplicationController
  # @route POST /settings/user/recovery_codes (settings_user_recovery_codes)
  def create
    authorize current_user, :update?

    unless current_user.two_factor_enrolled?
      redirect_back_or_to settings_user_security_path, alert: I18n.t("authentication.two_factor_required_first")
      return
    end

    codes = TwoFactorRecoveryCode.generate_for!(current_user)
    AuthenticationEvent.record!(user: current_user, event: "recovery_codes_regenerated", request: request)
    render json: { recovery_codes: codes }
  end
end
