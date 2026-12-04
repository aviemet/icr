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

    it "lets an unenrolled user navigate anywhere during the grace period" do
      get settings_company_url

      expect(response).to have_http_status(:ok)
    end

    it "stamps the grace start on the first request of an already-signed-in session and keeps it" do
      get settings_company_url
      stamp = user.reload.two_factor_grace_started_at
      expect(stamp).to be_within(1.minute).of(Time.current)
      expect(inertia.props[:alerts].first[:message]).not_to eq(I18n.t("alerts.two_factor.pending"))

      travel_to(1.hour.from_now) { get settings_company_url }

      expect(user.reload.two_factor_grace_started_at).to eq(stamp)
    end

    it "does not stamp when enforcement is off" do
      Setting.two_factor_required = false

      get settings_company_url

      expect(user.reload.two_factor_grace_started_at).to be_nil
    end

    it "warns the unenrolled user on the security page and in the alerts list" do
      user.update_columns(two_factor_grace_started_at: 1.day.ago) # rubocop:disable Rails/SkipsModelValidations

      get settings_user_security_url

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:two_factor_enforcement]).to include(locked_out: false, days_remaining: Setting.two_factor_grace_days - 1)
      expect(inertia.props[:alerts].pluck(:key)).to eq(["two_factor_enrollment"])
      expect(inertia.props[:alerts].first[:href]).to eq(settings_user_security_path)
    end

    it "lets an enrolled user through with no alerts" do
      credential = TotpCredential.new(user: user)
      credential.secret = ROTP::Base32.random
      credential.confirmed_at = Time.current
      credential.save!

      get settings_company_url

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:alerts]).to eq([])
      expect(user.reload.two_factor_grace_started_at).to be_nil
    end

    it "signs out a live session once the grace period has ended" do
      user.update_columns(two_factor_grace_started_at: (Setting.two_factor_grace_days + 1).days.ago) # rubocop:disable Rails/SkipsModelValidations

      get settings_company_url

      expect(response).to redirect_to(new_user_session_path)
      expect(flash[:alert][:message]).to eq(I18n.t("devise.failure.two_factor_locked_out"))
    end

    it "signs out a live Inertia session once the grace period has ended" do
      user.update_columns(two_factor_grace_started_at: (Setting.two_factor_grace_days + 1).days.ago) # rubocop:disable Rails/SkipsModelValidations

      get settings_company_url, headers: { "X-Inertia" => "true", "X-Requested-With" => "XMLHttpRequest" }

      expect(response).to redirect_to(new_user_session_path)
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
