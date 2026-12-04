# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Email confirmation", type: :request do
  let!(:user) { create(:user, confirmed_at: nil) }

  it "confirms the account and signs the user in with a valid token" do
    get user_confirmation_path(confirmation_token: user.confirmation_token)

    expect(user.reload).to be_confirmed
    expect(response).to have_http_status(:redirect)
    expect(response).not_to redirect_to(new_user_session_path)
  end

  it "returns to login when the token is missing" do
    get user_confirmation_path

    expect(response).to redirect_to(new_user_session_path)
    expect(user.reload).not_to be_confirmed
  end

  it "leaves the account unconfirmed for an unknown token" do
    get user_confirmation_path(confirmation_token: "bogus")

    expect(user.reload).not_to be_confirmed
    expect(response).to redirect_to(user_confirmation_path)
  end

  it "prefills the email on the resend form" do
    get new_user_confirmation_path(email: "someone@example.com")

    expect(inertia).to render_component("Devise/Confirmations/New")
    expect(inertia.props[:user]).to include(email: "someone@example.com")
  end

  it "resends instructions for an unconfirmed account" do
    ActionMailer::Base.deliveries.clear

    post user_confirmation_path, params: { user: { email: user.email } }

    expect(response).to redirect_to(new_user_session_path)
    expect(ActionMailer::Base.deliveries.last.to).to eq([user.email])
  end
end
