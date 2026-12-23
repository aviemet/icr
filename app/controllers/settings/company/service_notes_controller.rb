class Settings::Company::ServiceNotesController < ApplicationController
  include SettingsAccess
  include SettingsPersistence
  strong_params :settings, permit: [:service_note_attestation_required]

  # @route GET /settings/company/service_notes (settings_company_service_notes)
  def show
    authorize company

    render_settings_page("Settings/Company/ServiceNotes")
  end

  # @route PUT /settings/company/service_notes (settings_company_service_notes)
  # @route PATCH /settings/company/service_notes (settings_company_service_notes)
  def update
    authorize company, :update?
    persist_settings(redirect_path: settings_company_service_notes_path)
  end

  private

  def company
    @company ||= Company.instance
  end
end
