# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Password reset", type: :request do
  let!(:user) { create(:user, password: "Password1!", password_confirmation: "Password1!") }
  let(:raw_token) { user.send_reset_password_instructions }

  def reset_params(token, password)
    { user: { reset_password_token: token, password: password, password_confirmation: password } }
  end

  it "sets the new password, signs in, and revokes earlier sessions" do
    earlier = UserSession.create!(user: user, token_digest: UserSession.digest("old"), last_seen_at: Time.current)

    patch user_password_path, params: reset_params(raw_token, "Password2!")

    expect(response).to redirect_to(root_path)
    expect(user.reload.valid_password?("Password2!")).to be(true)
    expect(earlier.reload).not_to be_active
    expect(user.authentication_events.where(event: "password_reset")).to exist
    expect(user.user_sessions.active.count).to eq(1)
  end

  it "keeps the old password and returns to the form for an invalid token" do
    patch user_password_path, params: reset_params("bogus", "Password2!")

    expect(response).to redirect_to(edit_user_password_path(reset_password_token: "bogus"))
    expect(user.reload.valid_password?("Password1!")).to be(true)
  end

  it "keeps the old password when the new one is too weak" do
    patch user_password_path, params: reset_params(raw_token, "weak")

    expect(response).to have_http_status(:redirect)
    expect(user.reload.valid_password?("Password1!")).to be(true)
    expect(user.authentication_events.where(event: "password_reset")).to be_empty
  end

  it "passes the token to the edit page" do
    get edit_user_password_path(reset_password_token: "abc")

    expect(inertia).to render_component("Devise/Passwords/Edit")
    expect(inertia.props[:reset_password_token]).to eq("abc")
  end
end
