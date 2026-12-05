# frozen_string_literal: true

class Settings::People::SecuritiesController < ApplicationController
  include SettingsAccess
  expose :person, id: -> { params[:person_slug] || params[:slug] }, scope: -> { Person.includes_associated }, find_by: :slug

  strong_params :user, permit: [:password, :password_confirmation, :force_password_reset]

  before_action :require_linked_user!

  # @route PATCH /settings/people/:person_slug/security/password (settings_people_security_password)
  def update_password
    authorize :admin_security, :update?

    if @user.update(user_params.slice(:password, :password_confirmation))
      AuthenticationEvent.record!(
        user: @user,
        event: "password_set_by_admin",
        request: request,
        metadata: { actor_id: current_user.id },
      )
      Auth::SessionRegistry.revoke_all_for!(
        @user,
        request: request,
        reason: "admin_password_set",
        actor: current_user,
      )
      redirect_back_or_to settings_person_path(person), notice: I18n.t("authentication.admin_password_set")
    else
      redirect_back_or_to settings_person_path(person), alert: @user.errors.full_messages.to_sentence
    end
  end

  # @route PATCH /settings/people/:person_slug/security/force_password_reset (settings_people_security_force_password_reset)
  def force_password_reset
    authorize :admin_security, :update?

    enabled = ActiveModel::Type::Boolean.new.cast(user_params[:force_password_reset])
    @user.update!(force_password_reset: enabled)
    AuthenticationEvent.record!(
      user: @user,
      event: enabled ? "force_password_reset_enabled" : "force_password_reset_cleared",
      request: request,
      metadata: { actor_id: current_user.id },
    )
    redirect_back_or_to settings_person_path(person), notice: I18n.t("authentication.force_password_reset_updated")
  end

  # @route DELETE /settings/people/:person_slug/security/sessions/:id (settings_people_security_session)
  def revoke_session
    authorize :admin_security, :update?

    session_record = @user.user_sessions.find(params.expect(:id))
    Auth::SessionRegistry.revoke!(session_record, request: request, reason: "admin_revoke", actor: current_user)
    redirect_back_or_to settings_person_path(person), notice: I18n.t("authentication.session_revoked_one")
  end

  # @route DELETE /settings/people/:person_slug/security/sessions (settings_people_security_sessions)
  def revoke_sessions
    authorize :admin_security, :update?

    Auth::SessionRegistry.revoke_all_for!(@user, request: request, reason: "admin_revoke_all", actor: current_user)
    redirect_back_or_to settings_person_path(person), notice: I18n.t("authentication.sessions_revoked")
  end

  # @route DELETE /settings/people/:person_slug/security/two_factor (settings_people_security_two_factor)
  def clear_two_factor
    authorize :admin_security, :update?

    @user.totp_credential&.destroy!
    @user.webauthn_credentials.second_factor.delete_all
    @user.two_factor_recovery_codes.delete_all
    AuthenticationEvent.record!(
      user: @user,
      event: "two_factor_cleared",
      request: request,
      metadata: { actor_id: current_user.id, admin: true },
    )
    redirect_back_or_to settings_person_path(person), notice: I18n.t("authentication.admin_two_factor_cleared")
  end

  # @route PATCH /settings/people/:person_slug/security/two_factor_grace (settings_people_security_two_factor_grace)
  def restart_two_factor_grace
    authorize :admin_security, :update?

    Auth::TwoFactor.restart_grace!(@user)
    AuthenticationEvent.record!(
      user: @user,
      event: "two_factor_grace_restarted",
      request: request,
      metadata: { actor_id: current_user.id },
    )
    redirect_back_or_to settings_person_path(person), notice: I18n.t("authentication.admin_two_factor_grace_restarted")
  end

  private

  def require_linked_user!
    @user = person.user
    return if @user.present?

    redirect_back_or_to settings_person_path(person), alert: I18n.t("authentication.person_has_no_user")
  end
end
