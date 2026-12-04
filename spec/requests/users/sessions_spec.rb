# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Password sign-in and two-factor challenge", type: :request do
  let(:password) { "Password1!" }
  let!(:user) { create(:user, password: password, password_confirmation: password) }

  def enroll_totp(target_user)
    credential = TotpCredential.new(user: target_user)
    credential.secret = ROTP::Base32.random
    credential.confirmed_at = Time.current
    credential.save!
    credential
  end

  def sign_in_with_password(email: user.email, pass: password)
    post user_session_path, params: { user: { email: email, password: pass } }
  end

  describe "POST /login" do
    it "signs in and registers a session when no second factor is enrolled" do
      sign_in_with_password

      expect(response).to redirect_to(root_path)
      expect(user.user_sessions.active.count).to eq(1)
      expect(user.authentication_events.where(event: "sign_in")).to exist
    end

    it "records a failure event and returns to the login page for a wrong password" do
      sign_in_with_password(pass: "wrong-password")

      expect(response).to redirect_to(new_user_session_path)
      expect(user.authentication_events.where(event: "sign_in_failure")).to exist
      expect(user.user_sessions).to be_empty
    end

    it "returns to the login page for an unknown email without recording an event" do
      expect {
        sign_in_with_password(email: "nobody@example.com")
      }.not_to change(AuthenticationEvent, :count)

      expect(response).to redirect_to(new_user_session_path)
    end

    it "holds the sign-in at the two-factor step when a factor is enrolled" do
      enroll_totp(user)

      sign_in_with_password

      expect(response).to redirect_to(new_user_session_path)
      expect(user.user_sessions).to be_empty

      get settings_user_security_path

      expect(response).to redirect_to(new_user_session_path)

      get new_user_session_path

      expect(inertia.props).to include(login_step: "two_factor", pending_email: user.email)
      expect(inertia.props[:two_factor_methods]).to include("totp")
    end
  end

  describe "POST /login/two_factor" do
    let!(:credential) { enroll_totp(user) }

    before { sign_in_with_password }

    it "completes sign-in with a valid TOTP code" do
      post two_factor_user_session_path, params: { otp_attempt: ROTP::TOTP.new(credential.secret).now }

      expect(response).to redirect_to(root_path)
      expect(user.user_sessions.active.count).to eq(1)
      expect(user.authentication_events.where(event: "two_factor_challenge_success")).to exist
    end

    it "keeps the challenge open and records a failure for an invalid code" do
      post two_factor_user_session_path, params: { otp_attempt: "000000" }

      expect(response).to redirect_to(new_user_session_path)
      expect(user.user_sessions).to be_empty
      expect(user.authentication_events.where(event: "two_factor_challenge_failure")).to exist

      get new_user_session_path

      expect(inertia.props[:login_step]).to eq("two_factor")
    end

    it "completes sign-in with a recovery code and consumes it" do
      codes = TwoFactorRecoveryCode.generate_for!(user)

      post two_factor_user_session_path, params: { recovery_code: codes.first }

      expect(response).to redirect_to(root_path)
      expect(user.two_factor_recovery_codes.unused.count).to eq(codes.length - 1)
    end

    it "rejects a recovery code that was already used" do
      codes = TwoFactorRecoveryCode.generate_for!(user)
      TwoFactorRecoveryCode.consume!(user, codes.first)

      post two_factor_user_session_path, params: { recovery_code: codes.first }

      expect(response).to redirect_to(new_user_session_path)
      expect(user.user_sessions).to be_empty
    end

    it "sends the visitor to the login page when no password step is pending" do
      reset!

      post two_factor_user_session_path, params: { otp_attempt: "123456" }

      expect(response).to redirect_to(new_user_session_path)
      expect(flash[:alert][:message]).to eq(I18n.t("authentication.login_expired"))
    end
  end

  describe "GET /logout" do
    it "revokes the current session record" do
      sign_in_with_password
      session_record = user.user_sessions.active.first

      get destroy_user_session_path

      expect(session_record.reload).not_to be_active
      expect(user.authentication_events.where(event: "sign_out")).to exist
    end
  end
end
