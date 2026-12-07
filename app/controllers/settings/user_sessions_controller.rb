# frozen_string_literal: true

class Settings::UserSessionsController < ApplicationController
  expose :user_session, model: UserSession, scope: -> { current_user.user_sessions }

  # @route DELETE /settings/user/sessions/:id (settings_user_session)
  def destroy
    authorize current_user, :update?

    revoking_current_session = current_user_session&.id == user_session.id
    Auth::SessionRegistry.revoke!(user_session, request: request, reason: "user_revoke", actor: current_user)
    if revoking_current_session
      sign_out(current_user)
      redirect_to new_user_session_path, notice: I18n.t("authentication.session_revoked")
      return
    end

    redirect_back_or_to settings_user_security_path, notice: I18n.t("authentication.session_revoked_one")
  end

  # @route DELETE /settings/user/sessions (settings_user_sessions_bulk)
  def destroy_all
    authorize current_user, :update?

    Auth::SessionRegistry.revoke_all_for!(
      current_user,
      request: request,
      reason: "user_revoke_all",
      except_id: ActiveModel::Type::Boolean.new.cast(params[:except_current]) ? current_user_session&.id : nil,
      actor: current_user,
    )
    redirect_back_or_to settings_user_security_path, notice: I18n.t("authentication.sessions_revoked")
  end
end
