# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Settings user security", type: :request do
  it "updates the password for a signed-in user" do
    user = create(:user, password: "Password1!", password_confirmation: "Password1!")
    login_as(user, scope: :user)

    patch settings_account_password_path, params: {
      user: {
        password: "Password2!",
        password_confirmation: "Password2!",
      },
    }

    expect(response).to redirect_to(settings_user_security_path)
    expect(user.reload.valid_password?("Password2!")).to be(true)
    expect(user.authentication_events.where(event: "password_change")).to exist
  end

  it "includes factor props on user security settings" do
    user = create(:user)
    login_as(user, scope: :user)

    get settings_user_security_path

    expect(response).to have_http_status(:ok)
    expect(inertia).to render_component("Settings/User/Security")
    expect(inertia.props[:webauthn_credentials]).to be_a(Array)
    expect(inertia.props[:totp_enrolled]).to be(false)
  end
end
