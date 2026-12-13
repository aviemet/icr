require "rails_helper"
require_relative "../../../support/devise"

RSpec.describe "Settings::Company::IncidentReports", type: :request do
  login_user(:admin)

  describe "GET /show" do
    it "renders the incident report settings page" do
      get settings_company_incident_reports_url

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/Company/IncidentReports"
      expect(inertia.props[:settings][:sir_title_format] || inertia.props[:settings]["sir_title_format"]).to eq(Setting.sir_title_format)
      expect(inertia.props[:company]).to be_present
    end
  end

  describe "PATCH /update" do
    it "updates the SIR title format" do
      patch settings_company_incident_reports_url, params: {
        settings: { sir_title_format: "{last_name} SIR {incident_date:YYYY-MM-DD}" },
      }

      expect(response).to redirect_to(settings_company_incident_reports_path)
      expect(Setting.sir_title_format).to eq("{last_name} SIR {incident_date:YYYY-MM-DD}")
    end

    it "rejects an invalid SIR title format" do
      previous = Setting.sir_title_format

      patch settings_company_incident_reports_url, params: {
        settings: { sir_title_format: "{unknown_variable}" },
      }

      expect(flash[:alert]).to be_present
      expect(Setting.sir_title_format).to eq(previous)
    end
  end
end
