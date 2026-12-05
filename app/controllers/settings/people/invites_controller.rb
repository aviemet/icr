# frozen_string_literal: true

class Settings::People::InvitesController < ApplicationController
  include SettingsAccess
  expose :person, id: -> { params[:slug] }, scope: -> { Person.includes_associated }, find_by: :slug

  # @route POST /settings/people/:slug/invite (invite_settings_person)
  def create_for_person
    authorize :admin_security, :update?

    result = People::Invite.call(
      invited_by: current_user,
      person: person,
      email: invite_params[:email].presence || person.contact&.resolved_primary_email&.email,
    )

    if result.success?
      redirect_to settings_person_path(result.person), notice: I18n.t("authentication.invitation_sent")
    else
      redirect_to settings_person_path(person), alert: result.errors.to_sentence
    end
  end

  # @route POST /settings/people/:slug/invite/resend (resend_invite_settings_person)
  def resend
    authorize :admin_security, :update?

    result = People::ResendInvite.call(person: person, invited_by: current_user)

    if result.success?
      redirect_to settings_person_path(person), notice: I18n.t("authentication.invitation_resent")
    else
      redirect_to settings_person_path(person), alert: result.errors.to_sentence
    end
  end

  private

  def invite_params
    params.expect(
      invite: [:email],
    )
  end
end
