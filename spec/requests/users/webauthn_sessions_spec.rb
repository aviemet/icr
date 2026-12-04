# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Passkey sign-in", type: :request do
  let!(:user) { create(:user) }
  let(:relying_party) { instance_double(WebAuthn::RelyingParty) }

  def post_credential(external_id)
    post webauthn_user_session_path, params: { credential: { id: external_id, type: "public-key" } }
  end

  def start_challenge
    post webauthn_options_user_session_path
  end

  def enroll_totp(target_user)
    credential = TotpCredential.new(user: target_user)
    credential.secret = ROTP::Base32.random
    credential.confirmed_at = Time.current
    credential.save!
  end

  describe "POST /login/webauthn/options" do
    it "returns authentication options listing only primary passkeys" do
      primary = create(:webauthn_credential, user: user, usage: "primary")
      create(:webauthn_credential, user: user, usage: "second_factor", authenticator_type: "cross_platform")

      start_challenge

      body = response.parsed_body
      expect(response).to have_http_status(:ok)
      expect(body["challenge"]).to be_present
      expect(body["allowCredentials"].pluck("id")).to eq([primary.external_id])
    end
  end

  describe "POST /login/webauthn" do
    it "redirects to login when no challenge was issued" do
      post_credential("anything")

      expect(response).to redirect_to(new_user_session_path)
      expect(user.user_sessions).to be_empty
    end

    it "rejects a credential that is not a registered primary passkey" do
      second_factor = create(:webauthn_credential, user: user, usage: "second_factor", authenticator_type: "cross_platform")
      start_challenge

      post_credential(second_factor.external_id)

      expect(response).to redirect_to(new_user_session_path)
      expect(user.user_sessions).to be_empty
    end

    context "with a verified assertion" do
      let!(:passkey) { create(:webauthn_credential, user: user, usage: "primary", authenticator_type: "platform") }

      before do
        allow(Auth::WebauthnConfig).to receive(:relying_party).and_call_original
        start_challenge
        allow(Auth::WebauthnConfig).to receive(:relying_party).and_return(relying_party)
        allow(relying_party).to receive(:verify_authentication).and_return(instance_double(WebAuthn::PublicKeyCredentialWithAssertion, sign_count: 7))
      end

      it "signs in with a platform passkey and stores the new sign count" do
        post_credential(passkey.external_id)

        expect(response).to redirect_to(root_path)
        expect(passkey.reload.sign_count).to eq(7)
        expect(user.user_sessions.active.count).to eq(1)
        expect(user.authentication_events.where(event: "passkey_sign_in")).to exist
      end

      it "defers to the two-factor challenge for a roaming passkey when a factor is enrolled" do
        passkey.update!(authenticator_type: "cross_platform")
        enroll_totp(user)

        post_credential(passkey.external_id)

        expect(response).to redirect_to(new_user_session_path)
        expect(user.user_sessions).to be_empty
      end
    end

    it "returns to login with the verifier message when verification fails" do
      passkey = create(:webauthn_credential, user: user, usage: "primary")
      start_challenge
      allow(Auth::WebauthnConfig).to receive(:relying_party).and_return(relying_party)
      allow(relying_party).to receive(:verify_authentication).and_raise(WebAuthn::Error, "bad signature")

      post_credential(passkey.external_id)

      expect(response).to redirect_to(new_user_session_path)
      expect(flash[:alert][:message]).to eq("bad signature")
      expect(user.user_sessions).to be_empty
    end
  end
end
