# frozen_string_literal: true

require "rails_helper"

RSpec.describe Auth::SessionRegistry do
  def request_double(ip: "1.2.3.4", user_agent: "Mozilla/5.0 Chrome/120 Mac OS X")
    instance_double(ActionDispatch::Request, remote_ip: ip, user_agent: user_agent)
  end

  it "starts a session and records a sign_in event" do
    user = create(:user)
    warden_session = {}
    request = request_double

    record = described_class.start!(user: user, request: request, warden_session: warden_session)

    expect(record).to be_active
    expect(warden_session[described_class::SESSION_KEY]).to be_present
    expect(user.authentication_events.where(event: "sign_in")).to exist
  end

  it "rejects a revoked session token" do
    user = create(:user)
    warden_session = {}
    request = request_double
    record = described_class.start!(user: user, request: request, warden_session: warden_session)
    described_class.revoke!(record, request: request, reason: "test")

    expect(
      described_class.enforce!(user: user, warden_session: warden_session, request: request),
    ).to eq(:invalid)
  end

  it "revokes all active sessions for a user" do
    user = create(:user)
    request = request_double
    first = described_class.start!(user: user, request: request, warden_session: {})
    second = described_class.start!(user: user, request: request, warden_session: {})

    described_class.revoke_all_for!(user, request: request, reason: "revoke_all")

    expect(first.reload).not_to be_active
    expect(second.reload).not_to be_active
    expect(user.user_sessions.active).to be_empty
  end
end
