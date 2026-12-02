require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::Users", type: :request do
  login_user(:admin)

  describe "GET /settings/user" do
    it "redirects to appearance" do
      get settings_user_url

      expect(response).to redirect_to("/settings/user/appearance")
    end
  end

  describe "GET /settings/user/appearance" do
    it "renders the appearance settings page" do
      get settings_user_appearance_url

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/User/Appearance"
    end
  end

  describe "GET /settings/user/security" do
    it "renders the security settings page" do
      get settings_user_security_url

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/User/Security"
      expect(inertia.props[:webauthn_credentials]).to be_a(Array)
      expect(inertia.props).not_to have_key(:sessions)
    end
  end

  describe "GET /settings/user/sessions" do
    it "renders the sessions settings page" do
      get settings_user_sessions_url

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/User/Sessions"
      expect(inertia.props[:sessions]).to be_a(Array)
      expect(inertia.props[:authentication_events]).to be_a(Array)
    end
  end
end
