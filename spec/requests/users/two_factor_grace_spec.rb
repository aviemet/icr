# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Two-factor grace period at sign-in", type: :request do
  let(:password) { "Password1!" }
  let!(:user) { create(:user, password: password, password_confirmation: password) }

  around do |example|
    Setting.two_factor_required = true
    example.run
  ensure
    Setting.two_factor_required = false
  end

  def sign_in_with_password
    post user_session_path, params: { user: { email: user.email, password: password } }
  end

  def expire_grace!
    user.update_columns(two_factor_grace_started_at: (Setting.two_factor_grace_days + 1).days.ago) # rubocop:disable Rails/SkipsModelValidations
  end

  it "stamps the grace start and redirects to security settings on the first sign-in" do
    sign_in_with_password

    expect(response).to redirect_to(settings_user_security_path)
    expect(user.reload.two_factor_grace_started_at).to be_within(1.minute).of(Time.current)
  end

  it "lands later sign-ins on the normal page without restarting the grace period" do
    sign_in_with_password
    stamp = user.reload.two_factor_grace_started_at
    delete destroy_user_session_path

    sign_in_with_password

    expect(response).to redirect_to(root_path)
    expect(user.reload.two_factor_grace_started_at).to eq(stamp)
  end

  it "does not start a grace period for a user who already has a second factor" do
    credential = TotpCredential.new(user: user)
    credential.secret = ROTP::Base32.random
    credential.confirmed_at = Time.current
    credential.save!

    sign_in_with_password

    expect(response).to redirect_to(new_user_session_path)
    expect(user.reload.two_factor_grace_started_at).to be_nil
  end

  it "refuses a password sign-in after the grace period and creates no session" do
    expire_grace!

    sign_in_with_password
    get settings_user_security_path

    expect(response).to redirect_to(new_user_session_path)
    expect(user.user_sessions).to be_empty
  end

  it "refuses a magic-link sign-in after the grace period" do
    ActiveJob::Base.queue_adapter = :test
    request = instance_double(ActionDispatch::Request, remote_ip: "127.0.0.1", user_agent: "RSpec")
    raw = MagicLinkToken.issue!(user: user, request: request)
    expire_grace!

    get consume_user_magic_link_path(raw)
    get settings_user_security_path

    expect(response).to redirect_to(new_user_session_path)
    expect(user.user_sessions).to be_empty
  end

  it "reports the lockout instead of invalid credentials for an Inertia password sign-in" do
    expire_grace!

    post user_session_path,
      params: { user: { email: user.email, password: password } },
      headers: { "X-Inertia" => "true", "X-Requested-With" => "XMLHttpRequest" }

    expect(response).to redirect_to(new_user_session_path)
    expect(flash[:alert][:message]).to eq(I18n.t("devise.failure.two_factor_locked_out"))
  end

  it "allows sign-in again once the grace period is restarted" do
    expire_grace!
    Auth::TwoFactor.restart_grace!(user)

    sign_in_with_password

    expect(response).to redirect_to(root_path)
    expect(user.user_sessions.active.count).to eq(1)
  end
end
