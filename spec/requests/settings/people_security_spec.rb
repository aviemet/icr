# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Settings people security (admin break-glass)", type: :request do
  let!(:target_user) { create(:user, password: "Password1!", password_confirmation: "Password1!") }
  let(:person) { target_user.person }

  def make_session(user)
    UserSession.create!(user: user, token_digest: UserSession.digest(SecureRandom.hex), last_seen_at: Time.current)
  end

  context "when logeed in as an administrator" do
    login_admin

    it "sets a new password and revokes the user's sessions" do
      session_record = make_session(target_user)

      patch settings_people_security_password_path(person), params: { password: "Password2!", password_confirmation: "Password2!" }

      expect(target_user.reload.valid_password?("Password2!")).to be(true)
      expect(session_record.reload).not_to be_active
      event = target_user.authentication_events.find_by(event: "password_set_by_admin")
      expect(event.metadata).to include("actor_id" => @admin.id)
    end

    it "keeps the old password when the new one is invalid" do
      patch settings_people_security_password_path(person), params: { password: "weak", password_confirmation: "weak" }

      expect(target_user.reload.valid_password?("Password1!")).to be(true)
      expect(target_user.authentication_events.where(event: "password_set_by_admin")).to be_empty
    end

    it "toggles the forced password reset flag in both directions" do
      patch settings_people_security_force_password_reset_path(person), params: { force_password_reset: "true" }
      expect(target_user.reload.force_password_reset?).to be(true)

      patch settings_people_security_force_password_reset_path(person), params: { force_password_reset: "false" }
      expect(target_user.reload.force_password_reset?).to be(false)
      expect(target_user.authentication_events.pluck(:event)).to include("force_password_reset_enabled", "force_password_reset_cleared")
    end

    it "revokes a single session of that user" do
      session_record = make_session(target_user)
      untouched = make_session(target_user)

      delete settings_people_security_session_path(person, session_record)

      expect(session_record.reload).not_to be_active
      expect(untouched.reload).to be_active
    end

    it "revokes every session of that user" do
      records = Array.new(2) { make_session(target_user) }

      delete settings_people_security_sessions_path(person)

      expect(records.map { |record| record.reload.active? }).to all(be(false))
    end

    it "clears TOTP, security keys, and recovery codes but keeps passkeys" do
      credential = TotpCredential.new(user: target_user)
      credential.secret = ROTP::Base32.random
      credential.confirmed_at = Time.current
      credential.save!
      create(:webauthn_credential, user: target_user, usage: "second_factor", authenticator_type: "cross_platform")
      passkey = create(:webauthn_credential, user: target_user, usage: "primary")
      TwoFactorRecoveryCode.generate_for!(target_user)

      delete settings_people_security_two_factor_path(person)

      target_user.reload
      expect(target_user.two_factor_enrolled?).to be(false)
      expect(target_user.two_factor_recovery_codes).to be_empty
      expect(WebauthnCredential.exists?(passkey.id)).to be(true)
    end

    it "reports a person without a login instead of failing" do
      person_without_login = create(:person)

      patch settings_people_security_password_path(person_without_login), params: { password: "Password2!", password_confirmation: "Password2!" }

      expect(response).to have_http_status(:redirect)
      expect(AuthenticationEvent.where(event: "password_set_by_admin")).to be_empty
    end
  end

  context "when logeed in as a non-administrator" do
    login_user(:employee)

    it "cannot reset another user's password or clear their factors" do
      patch settings_people_security_password_path(person), params: { password: "Password2!", password_confirmation: "Password2!" }
      delete settings_people_security_two_factor_path(person)

      expect(target_user.reload.valid_password?("Password1!")).to be(true)
      expect(target_user.authentication_events.where(event: %w[password_set_by_admin two_factor_cleared])).to be_empty
    end
  end
end
