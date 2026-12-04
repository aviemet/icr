require "rails_helper"

RSpec.describe "Authentication gating", type: :request do
  let(:user) { create(:user, :admin) }

  before { sign_in user }

  describe "forced password reset" do
    before { user.update_columns(force_password_reset: true) } # rubocop:disable Rails/SkipsModelValidations

    it "sends the user to the reset page from any other page" do
      get settings_company_url

      expect(response).to redirect_to(settings_edit_force_password_path)
    end

    it "serves the reset page itself" do
      get settings_edit_force_password_url

      expect(response).to have_http_status(:ok)
    end
  end

  describe "required two-factor enrollment" do
    around do |example|
      Setting.two_factor_required = true
      example.run
    ensure
      Setting.two_factor_required = false
    end

    it "sends an unenrolled user to security settings with an alert" do
      get settings_company_url

      expect(response).to redirect_to(settings_user_security_path)
      expect(flash[:alert][:message]).to eq(I18n.t("authentication.two_factor_enrollment_required"))
    end

    it "serves the security settings page where enrollment happens" do
      get settings_user_security_url

      expect(response).to have_http_status(:ok)
    end

    it "lets an enrolled user through" do
      credential = TotpCredential.new(user: user)
      credential.secret = ROTP::Base32.random
      credential.confirmed_at = Time.current
      credential.save!

      get settings_company_url

      expect(response).to have_http_status(:ok)
    end
  end

  describe "revoked sessions" do
    it "signs the user out and returns to login once the registered session is revoked" do
      get settings_company_url
      expect(response).to have_http_status(:ok)

      user.user_sessions.active.find_each { |record| record.revoke!(reason: "revoked") }
      get settings_company_url

      expect(response).to redirect_to(new_user_session_path)
      expect(flash[:alert][:message]).to eq(I18n.t("authentication.session_revoked"))
    end
  end
end
