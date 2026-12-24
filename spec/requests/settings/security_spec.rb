# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Settings security", type: :request do
  describe "as admin" do
    login_admin

    def enroll_admin_totp
      credential = TotpCredential.new(user: @admin)
      credential.secret = ROTP::Base32.random
      credential.confirmed_at = Time.current
      credential.save!
    end

    it "redirects the security root to authentication" do
      get "/settings/security"

      expect(response).to redirect_to("/settings/security/authentication")
    end

    it "renders the authentication settings page" do
      get settings_security_authentication_path

      expect(response).to have_http_status(:ok)
      expect(inertia).to render_component("Settings/Security/Authentication")
      expect(inertia.props[:security]).to include(two_factor_required: false)
      expect(inertia.props[:settings]).to include(:company_name)
      expect(inertia.props[:settings]).not_to eq(inertia.props[:security])
    end

    it "renders the audit settings page" do
      create(:user).tap do |user|
        AuthenticationEvent.record!(
          user: user,
          event: "sign_in",
          request: instance_double(ActionDispatch::Request, remote_ip: "127.0.0.1", user_agent: "RSpec"),
        )
      end

      get settings_security_audit_path

      expect(response).to have_http_status(:ok)
      expect(inertia).to render_component("Settings/Security/Audit")
      expect(inertia.props[:authentication_events]).to be_an(Array)
      expect(inertia.props[:authentication_events].first).to include(:event, :user_email)
      expect(inertia.props[:settings]).to include(:company_name)
    end

    it "lists sensitive access events on the audit page" do
      client = create(:client, uci_number: "UCI-AUDIT-SECRET")
      SensitiveAccessEvent.record!(
        user: @admin,
        action: "client_show",
        record: client,
        request: instance_double(ActionDispatch::Request, remote_ip: "10.0.0.8", user_agent: "RSpec"),
        metadata: { "surface" => "show" },
      )

      get settings_security_audit_path

      listed = inertia.props[:sensitive_access_events]
      expect(listed.pluck(:action)).to include("client_show")
      expect(listed.find { |event| event[:record_id] == client.id }[:metadata]).to eq("surface" => "show")
      expect(listed.to_json).not_to include("UCI-AUDIT-SECRET")
    end

    it "clears every grace stamp when two-factor enforcement is switched on" do
      enroll_admin_totp
      stamped = create(:user)
      Auth::TwoFactor.restart_grace!(stamped)

      patch settings_security_authentication_path, params: { settings: { two_factor_required: true } }

      expect(stamped.reload.two_factor_grace_started_at).to be_nil
    ensure
      Setting.two_factor_required = false
    end

    it "refuses to enable enforcement while the admin has no second factor" do
      stamped = create(:user)
      Auth::TwoFactor.restart_grace!(stamped)

      patch settings_security_authentication_path, params: { settings: { two_factor_required: true } }

      expect(response).to redirect_to(settings_security_authentication_path)
      expect(flash[:alert][:message]).to eq(I18n.t("authentication.two_factor_enroll_before_enforcing"))
      expect(Setting.two_factor_required).to be(false)
      expect(stamped.reload.two_factor_grace_started_at).not_to be_nil
    end

    it "still lets an unenrolled admin turn enforcement off" do
      Setting.two_factor_required = true

      patch settings_security_authentication_path, params: { settings: { two_factor_required: false } }

      expect(Setting.two_factor_required).to be(false)
    ensure
      Setting.two_factor_required = false
    end

    it "reports whether the admin has a second factor so the page can warn before enabling" do
      get settings_security_authentication_path
      expect(inertia.props[:security]).to include(current_user_two_factor_enrolled: false)

      enroll_admin_totp
      get settings_security_authentication_path
      expect(inertia.props[:security]).to include(current_user_two_factor_enrolled: true)
    end

    it "keeps grace stamps when enforcement is already on" do
      Setting.two_factor_required = true
      stamped = create(:user)
      travel_to(2.days.ago) { Auth::TwoFactor.restart_grace!(stamped) }

      expect {
        patch settings_security_authentication_path, params: { settings: { two_factor_required: true } }
      }.not_to(change { stamped.reload.two_factor_grace_started_at })
    ensure
      Setting.two_factor_required = false
    end

    it "updates the grace days without touching the enforcement switch" do
      Setting.two_factor_required = true

      patch settings_security_authentication_path, params: { settings: { two_factor_grace_days: 14 } }

      expect(Setting.two_factor_grace_days).to eq(14)
      expect(Setting.two_factor_required).to be(true)
    ensure
      Setting.two_factor_required = false
      Setting.two_factor_grace_days = Setting::DEFAULT_SETTINGS[:two_factor_grace_days]
    end

    it "rejects grace days below one" do
      patch settings_security_authentication_path, params: { settings: { two_factor_grace_days: 0 } }

      expect(Setting.two_factor_grace_days).to eq(Setting::DEFAULT_SETTINGS[:two_factor_grace_days])
    end

    it "allows enabling site-wide two-factor once the admin has a second factor" do
      enroll_admin_totp

      patch settings_security_authentication_path, params: { settings: { two_factor_required: true } }

      expect(response).to redirect_to(settings_security_authentication_path)
      expect(Setting.two_factor_required).to be(true)
    ensure
      Setting.two_factor_required = false
    end
  end

  describe "as employee" do
    login_user(:employee)

    it "forbids showing authentication settings" do
      get settings_security_authentication_path

      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
    end

    it "forbids showing audit settings" do
      get settings_security_audit_path

      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
    end

    it "forbids updating authentication settings" do
      patch settings_security_authentication_path, params: { settings: { two_factor_required: true } }

      expect(response).to have_http_status(:redirect)
      expect(Setting.two_factor_required).to be(false)
    end
  end
end
