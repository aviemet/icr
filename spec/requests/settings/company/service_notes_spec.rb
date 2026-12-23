require "rails_helper"
require_relative "../../../support/devise"

RSpec.describe "Settings::Company::ServiceNotes", type: :request do
  login_user(:admin)

  describe "GET /show" do
    it "renders the service note settings page" do
      get settings_company_service_notes_url

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/Company/ServiceNotes"
      expect(inertia.props[:settings][:service_note_attestation_required]).to be(false)
    end
  end

  describe "PATCH /update" do
    it "toggles the attestation requirement" do
      patch settings_company_service_notes_url, params: { settings: { service_note_attestation_required: true } }

      expect(response).to redirect_to(settings_company_service_notes_path)
      expect(Setting.service_note_attestation_required).to be(true)

      patch settings_company_service_notes_url, params: { settings: { service_note_attestation_required: false } }

      expect(Setting.service_note_attestation_required).to be(false)
    end
  end
end
