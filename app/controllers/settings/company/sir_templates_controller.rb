class Settings::Company::SirTemplatesController < ApplicationController
  include SettingsAccess

  # @route POST /settings/company/sir_template (settings_company_sir_template)
  def create
    authorize company, :update?

    begin
      IncidentReports::SirTemplateUpload.call(company: company, upload: params[:sir_template])
      redirect_to settings_company_incident_reports_path, success: t("settings.notices.updated")
    rescue IncidentReports::SirTemplateUpload::InvalidTemplate, IncidentReports::OfficeCrypto::Error
      redirect_to settings_company_incident_reports_path, alert: t("settings.company.sir_template_rejected")
    end
  end

  # @route DELETE /settings/company/sir_template (settings_company_sir_template)
  def destroy
    authorize company, :update?
    company.sir_template_override.purge if company.sir_template_override.attached?
    company.update!(sir_template_override_code: nil, sir_template_override_revision: nil)
    redirect_to settings_company_incident_reports_path, success: t("settings.notices.updated")
  end

  private

  def company
    @company ||= Company.instance
  end
end
