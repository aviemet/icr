# frozen_string_literal: true

class Settings::PasswordsController < ApplicationController
  # @route PATCH /settings/user/password (settings_account_password)
  # @route PUT /settings/user/password (settings_account_password)
  def update
    authorize current_user, :update?

    if current_user.update(password: params[:password], password_confirmation: params[:password_confirmation])
      AuthenticationEvent.record!(user: current_user, event: "password_change", request: request)
      Auth::SessionRegistry.revoke_all_for!(
        current_user,
        request: request,
        reason: "password_change",
        except_id: current_user_session&.id,
        actor: current_user,
      )
      bypass_sign_in(current_user)
      redirect_back_or_to settings_user_security_path, notice: I18n.t("authentication.password_changed")
    else
      redirect_back_or_to settings_user_security_path, alert: current_user.errors.full_messages.to_sentence
    end
  end
end
