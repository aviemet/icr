require "rails_helper"

RSpec.describe "Devise pages", type: :request do
  describe "GET /login" do
    it "renders a successful response" do
      get new_user_session_url

      expect(response).to be_successful
      expect_inertia.to render_component "Devise/Login"
    end

    it "does not offer public registration" do
      get new_user_session_url

      expect(response.body).not_to include("/users/register")
      expect(response.body).not_to include(">Register<")
    end
  end

  describe "public registration routes" do
    it "are not defined" do
      expect {
        Rails.application.routes.recognize_path("/users/register", method: :get)
      }.to raise_error(ActionController::RoutingError)
    end
  end

  describe "GET /users/password/new" do
    it "renders a successful response" do
      get new_user_password_url

      expect(response).to be_successful
      expect_inertia.to render_component "Devise/Passwords/New"
    end
  end

  describe "GET /users/confirmation/new" do
    it "renders a successful response" do
      get new_user_confirmation_url

      expect(response).to be_successful
      expect_inertia.to render_component "Devise/Confirmations/New"
    end
  end

  describe "GET /users/invitation/accept" do
    it "renders the accept invitation page" do
      admin = create(:user, :admin)
      result = People::Invite.call(
        invited_by: admin,
        email: "accept.page@example.com",
        account_type: "administrator",
        first_name: "Accept",
        last_name: "Page",
      )

      get accept_user_invitation_url(invitation_token: result.user.raw_invitation_token)

      expect(response).to be_successful
      expect_inertia.to render_component "Devise/Invitations/Edit"
    end
  end

  describe "PUT /users/invitation" do
    it "accepts the invitation and signs the user in" do
      admin = create(:user, :admin)
      result = People::Invite.call(
        invited_by: admin,
        email: "accept.update@example.com",
        account_type: "administrator",
        first_name: "Accept",
        last_name: "Update",
      )
      token = result.user.raw_invitation_token

      put user_invitation_path, params: {
        user: {
          invitation_token: token,
          password: "Password1!",
          password_confirmation: "Password1!",
        },
      }

      expect(response).to be_redirect
      expect(result.user.reload).not_to be_invitation_pending
    end
  end
end
