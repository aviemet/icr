# frozen_string_literal: true

class Settings::People::AdministratorsController < ApplicationController
  include SettingsAccess
  expose :person, id: -> { params[:slug] }, scope: -> { Person.includes_associated }, find_by: :slug

  # @route POST /settings/people/:slug/administrator (administrator_settings_person)
  def create
    authorize :admin_security, :update?

    result = People::SetAdministrator.call(person: person, actor: current_user, administrator: true)

    if result.success?
      redirect_back_or_to settings_person_path(person), notice: I18n.t("authentication.administrator_granted")
    else
      redirect_back_or_to settings_person_path(person), alert: result.errors.to_sentence
    end
  end

  # @route DELETE /settings/people/:slug/administrator (administrator_settings_person)
  def destroy
    authorize :admin_security, :update?

    result = People::SetAdministrator.call(person: person, actor: current_user, administrator: false)

    if result.success?
      redirect_back_or_to settings_people_path, notice: I18n.t("authentication.administrator_removed")
    else
      redirect_back_or_to settings_people_path, alert: result.errors.to_sentence
    end
  end
end
