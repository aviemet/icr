# frozen_string_literal: true

class Settings::People::InvitesController < ApplicationController
  expose :person, id: -> { params[:slug] }, scope: -> { Person.includes_associated }, find_by: :slug

  # @route GET /settings/people/invite (invite_settings_people)
  def new
    authorize :admin_security, :update?

    render inertia: "Settings/People/Invite", props: {}
  end

  # @route POST /settings/people/invite (invite_settings_people)
  def create
    authorize :admin_security, :update?

    result = People::Invite.call(
      invited_by: current_user,
      email: invite_params[:email],
      first_name: invite_params[:first_name],
      last_name: invite_params[:last_name],
      middle_name: invite_params[:middle_name],
      nick_name: invite_params[:nick_name],
    )

    if result.success?
      redirect_to settings_person_path(result.person), notice: I18n.t("authentication.invitation_sent")
    else
      redirect_to invite_settings_people_path, alert: result.errors.to_sentence
    end
  end

  # @route POST /settings/people/:slug/invite (invite_settings_person)
  def create_for_person
    authorize :admin_security, :update?

    result = People::Invite.call(
      invited_by: current_user,
      person: person,
      email: invite_params[:email].presence || person.contact&.primary_email&.email,
      account_type: invite_params[:account_type],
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
      invite: [:email,
               :account_type,
               :first_name,
               :last_name,
               :middle_name,
               :nick_name],
    )
  end
end
