# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Settings user authentication factors", type: :request do
  let(:password) { "Password1!" }
  let!(:user) { create(:user, password: password, password_confirmation: password) }

  before { login_as(user, scope: :user) }

  def enroll_totp(target_user = user)
    credential = TotpCredential.new(user: target_user)
    credential.secret = ROTP::Base32.random
    credential.confirmed_at = Time.current
    credential.save!
    credential
  end

  describe "authenticator app" do
    it "issues a provisioning secret and QR code without confirming enrollment" do
      post settings_user_totp_path

      body = response.parsed_body
      expect(body["secret"]).to be_present
      expect(body["otpauth_uri"]).to start_with("otpauth://totp/")
      expect(body["qr_data_url"]).to start_with("data:image/png;base64,")
      expect(user.reload.totp_credential).not_to be_confirmed
      expect(user.two_factor_enrolled?).to be(false)
    end

    it "confirms enrollment with a valid code and issues recovery codes" do
      post settings_user_totp_path
      secret = response.parsed_body["secret"]

      post confirm_settings_user_totp_path, params: { otp_attempt: ROTP::TOTP.new(secret).now }

      expect(user.reload.totp_credential).to be_confirmed
      expect(user.two_factor_recovery_codes.unused.count).to eq(10)
      expect(user.authentication_events.where(event: "two_factor_enrolled")).to exist
    end

    it "leaves enrollment unconfirmed for an invalid code" do
      post settings_user_totp_path

      post confirm_settings_user_totp_path, params: { otp_attempt: "000000" }

      expect(user.reload.totp_credential).not_to be_confirmed
      expect(user.two_factor_recovery_codes).to be_empty
    end

    it "removes the authenticator and records the change" do
      enroll_totp

      delete settings_user_totp_path

      expect(user.reload.totp_credential).to be_nil
      expect(user.authentication_events.where(event: "two_factor_cleared")).to exist
    end
  end

  describe "recovery codes" do
    it "refuses to issue codes before any second factor is enrolled" do
      post settings_user_recovery_codes_path

      expect(user.two_factor_recovery_codes).to be_empty
    end

    it "replaces the existing codes when a factor is enrolled" do
      enroll_totp
      old_codes = TwoFactorRecoveryCode.generate_for!(user)

      post settings_user_recovery_codes_path

      new_codes = response.parsed_body["recovery_codes"]
      expect(new_codes.length).to eq(10)
      expect(new_codes & old_codes).to be_empty
      expect(user.two_factor_recovery_codes.unused.count).to eq(10)
    end
  end

  describe "passkeys and security keys" do
    let(:relying_party) { instance_double(WebAuthn::RelyingParty) }
    let(:verified) do
      instance_double(WebAuthn::PublicKeyCredentialWithAttestation, id: "ext-id-1", public_key: "pk-1", sign_count: 0)
    end

    def start_registration(usage)
      post options_settings_user_webauthn_index_path, params: { usage: usage }
    end

    it "stores a platform authenticator challenge for a primary passkey" do
      start_registration("primary")

      expect(response.parsed_body["challenge"]).to be_present
      expect(response.parsed_body.dig("authenticatorSelection", "authenticatorAttachment")).to eq("platform")
    end

    it "registers a primary passkey after verification" do
      start_registration("primary")
      allow(Auth::WebauthnConfig).to receive(:relying_party).and_return(relying_party)
      allow(relying_party).to receive(:verify_registration).and_return(verified)

      post settings_user_webauthn_index_path, params: { credential: { id: "ext-id-1" } }

      credential = user.webauthn_credentials.sole
      expect(credential).to have_attributes(usage: "primary", authenticator_type: "platform", nickname: "Passkey", external_id: "ext-id-1")
      expect(user.two_factor_recovery_codes).to be_empty
      expect(user.authentication_events.where(event: "passkey_enrolled")).to exist
    end

    it "registers a security key as a second factor and issues recovery codes" do
      start_registration("second_factor")
      allow(Auth::WebauthnConfig).to receive(:relying_party).and_return(relying_party)
      allow(relying_party).to receive(:verify_registration).and_return(verified)

      post settings_user_webauthn_index_path, params: {
        credential: { id: "ext-id-1" },
        webauthn_credential: { nickname: "YubiKey" },
      }

      credential = user.webauthn_credentials.sole
      expect(credential).to have_attributes(usage: "second_factor", authenticator_type: "cross_platform", nickname: "YubiKey")
      expect(user.two_factor_recovery_codes.unused.count).to eq(10)
      expect(user.two_factor_enrolled?).to be(true)
    end

    it "refuses registration when no challenge is pending" do
      post settings_user_webauthn_index_path, params: { credential: { id: "ext-id-1" } }

      expect(user.webauthn_credentials).to be_empty
    end

    it "keeps the account unchanged when the verifier rejects the attestation" do
      start_registration("primary")
      allow(Auth::WebauthnConfig).to receive(:relying_party).and_return(relying_party)
      allow(relying_party).to receive(:verify_registration).and_raise(WebAuthn::Error, "bad attestation")

      post settings_user_webauthn_index_path, params: { credential: { id: "ext-id-1" } }

      expect(user.webauthn_credentials).to be_empty
    end

    it "deletes only the signed-in user's credential" do
      mine = create(:webauthn_credential, user: user, usage: "primary")
      theirs = create(:webauthn_credential)

      delete settings_user_webauthn_path(mine)

      expect(WebauthnCredential.exists?(mine.id)).to be(false)
      expect(user.authentication_events.where(event: "passkey_removed")).to exist

      expect {
        delete settings_user_webauthn_path(theirs)
      }.not_to change(WebauthnCredential, :count)
    end
  end

  describe "sessions" do
    before { get settings_user_security_path }

    let(:current_record) { user.user_sessions.active.first }

    def other_session
      UserSession.create!(user: user, token_digest: UserSession.digest(SecureRandom.hex), last_seen_at: Time.current)
    end

    it "revokes another session and keeps the current one signed in" do
      other = other_session

      delete settings_user_session_path(other)

      expect(other.reload).not_to be_active
      expect(user.user_sessions.active.count).to eq(1)
      expect(user.authentication_events.where(event: "session_revoked")).to exist
    end

    it "signs out when the current session is revoked" do
      delete settings_user_session_path(current_record)

      expect(response).to redirect_to(new_user_session_path)
      expect(user.user_sessions.active).to be_empty
    end

    it "cannot revoke a session owned by another user" do
      foreign = UserSession.create!(user: create(:user), token_digest: UserSession.digest(SecureRandom.hex), last_seen_at: Time.current)

      delete settings_user_session_path(foreign)

      expect(foreign.reload).to be_active
    end

    it "revokes every session except the current one when requested" do
      other = other_session
      current_id = current_record.id

      delete settings_user_sessions_bulk_path, params: { except_current: "true" }

      expect(other.reload).not_to be_active
      expect(UserSession.find(current_id)).to be_active
    end
  end

  describe "forced password reset" do
    before { user.update!(force_password_reset: true) }

    it "redirects other pages to the reset form" do
      get settings_general_path

      expect(response).to redirect_to(settings_edit_force_password_path)
    end

    it "clears the flag, sets the password, and revokes other sessions" do
      get settings_edit_force_password_path
      other = UserSession.create!(user: user, token_digest: UserSession.digest(SecureRandom.hex), last_seen_at: Time.current)

      patch settings_force_password_path, params: { user: { password: "Password2!", password_confirmation: "Password2!" } }

      user.reload
      expect(user.force_password_reset?).to be(false)
      expect(user.valid_password?("Password2!")).to be(true)
      expect(other.reload).not_to be_active
      expect(user.authentication_events.where(event: "force_password_reset_cleared")).to exist
    end

    it "keeps the flag when the new password fails validation" do
      patch settings_force_password_path, params: { user: { password: "weak", password_confirmation: "weak" } }

      expect(response).to redirect_to(settings_edit_force_password_path)
      expect(user.reload.force_password_reset?).to be(true)
    end
  end

  describe "required two-factor enrollment" do
    around do |example|
      Setting.two_factor_required = true
      example.run
    ensure
      Setting.two_factor_required = false
    end

    it "lets an unenrolled user open other settings pages" do
      get settings_user_appearance_path

      expect(response).to have_http_status(:ok)
    end

    it "lets an enrolled user through" do
      enroll_totp

      get settings_user_security_path

      expect(response).to have_http_status(:ok)
    end
  end
end
