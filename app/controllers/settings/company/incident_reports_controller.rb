class Settings::Company::IncidentReportsController < ApplicationController
  include SettingsAccess
  include SettingsPersistence
  strong_params :settings, permit: [:sir_title_format]

  # @route GET /settings/company/incident_reports (settings_company_incident_reports)
  def show
    authorize company

    render inertia: "Settings/Company/IncidentReports", props: {
      company: -> { company.render(:show) },
      settings: -> { Setting.render },
    }
  end

  # @route PUT /settings/company/incident_reports (settings_company_incident_reports)
  # @route PATCH /settings/company/incident_reports (settings_company_incident_reports)
  def update
    authorize company, :update?
    persist_settings(redirect_path: settings_company_incident_reports_path)
  end

  private

  def company
    @company ||= Company.instance
  end
end
