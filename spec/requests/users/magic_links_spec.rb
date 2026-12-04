# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Magic link sign-in", type: :request do
  let!(:user) { create(:user) }

  before { ActiveJob::Base.queue_adapter = :test }

  def issue_token(target_user = user)
    request = instance_double(ActionDispatch::Request, remote_ip: "127.0.0.1", user_agent: "RSpec")
    MagicLinkToken.issue!(user: target_user, request: request)
  end

  def enroll_totp(target_user)
    credential = TotpCredential.new(user: target_user)
    credential.secret = ROTP::Base32.random
    credential.confirmed_at = Time.current
    credential.save!
  end

  describe "GET /login/magic_link/:token" do
    it "signs the user in and consumes the token" do
      raw = issue_token

      get consume_user_magic_link_path(raw)

      expect(response).to redirect_to(root_path)
      expect(user.user_sessions.active.count).to eq(1)
      expect(user.authentication_events.where(event: "magic_link_consumed")).to exist
      expect(MagicLinkToken.usable.where(user: user)).to be_empty
    end

    it "rejects a token that was already consumed" do
      raw = issue_token
      get consume_user_magic_link_path(raw)
      reset!

      get consume_user_magic_link_path(raw)

      expect(response).to redirect_to(new_user_session_path)
      expect(user.user_sessions.active.count).to eq(1)
    end

    it "rejects an unknown token" do
      get consume_user_magic_link_path("not-a-real-token")

      expect(response).to redirect_to(new_user_session_path)
      expect(user.user_sessions).to be_empty
    end

    it "rejects an expired token" do
      raw = issue_token
      MagicLinkToken.update_all(expires_at: 1.minute.ago) # rubocop:disable Rails/SkipsModelValidations

      get consume_user_magic_link_path(raw)

      expect(response).to redirect_to(new_user_session_path)
      expect(user.user_sessions).to be_empty
    end

    it "defers to the two-factor challenge when a factor is enrolled" do
      enroll_totp(user)
      raw = issue_token

      get consume_user_magic_link_path(raw)

      expect(response).to redirect_to(new_user_session_path)
      expect(user.user_sessions).to be_empty

      get settings_user_security_path

      expect(response).to redirect_to(new_user_session_path)

      get new_user_session_path

      expect(inertia.props).to include(login_step: "two_factor")
      expect(inertia.props[:two_factor_methods]).to eq(["totp"])
    end
  end

  describe "POST /login/magic_link" do
    it "issues a token and queues the email for a known address" do
      expect {
        post user_magic_link_path, params: { email: " #{user.email.upcase} " }
      }.to change { MagicLinkToken.where(user: user).count }.by(1)
        .and have_enqueued_mail(AuthMailer, :magic_link)

      expect(response).to redirect_to(new_user_session_path)
      expect(user.authentication_events.where(event: "magic_link_requested")).to exist
    end

    it "responds identically for an unknown address without issuing a token" do
      expect {
        post user_magic_link_path, params: { email: "nobody@example.com" }
      }.not_to change(MagicLinkToken, :count)

      expect(response).to redirect_to(new_user_session_path)
    end

    it "stops issuing tokens after five requests in the rate-limit window" do
      allow(Rails).to receive(:cache).and_return(ActiveSupport::Cache::MemoryStore.new)

      expect {
        6.times { post user_magic_link_path, params: { email: user.email } }
      }.to change { MagicLinkToken.where(user: user).count }.by(5)
    end
  end
end
