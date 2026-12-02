# frozen_string_literal: true

class Settings::ForcePasswordsController < ApplicationController
  skip_before_action :enforce_force_password_reset!
  skip_before_action :enforce_two_factor_enrollment!

  # @route GET /settings/user/force_password (settings_edit_force_password)
  def edit
    authorize current_user, :update?
    render inertia: "Settings/ForcePassword"
  end

  # @route PUT /settings/user/force_password (settings_force_password)
  # @route PATCH /settings/user/force_password (settings_force_password)
  def update
    authorize current_user, :update?

    if current_user.update(
      password: params[:password],
      password_confirmation: params[:password_confirmation],
      force_password_reset: false,
    )
      AuthenticationEvent.record!(
        user: current_user,
        event: "force_password_reset_cleared",
        request: request,
      )
      Auth::SessionRegistry.revoke_all_for!(
        current_user,
        request: request,
        reason: "force_password_reset",
        except_id: current_user_session&.id,
        actor: current_user,
      )
      bypass_sign_in(current_user)
      redirect_to after_sign_in_path_for(current_user), notice: I18n.t("authentication.password_changed")
    else
      redirect_to settings_edit_force_password_path, alert: current_user.errors.full_messages.to_sentence
    end
  end
end
