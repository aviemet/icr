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
        person: create(:person),
        email: "accept.page@example.com",
      )

      get accept_user_invitation_url(invitation_token: result.user.raw_invitation_token)

      expect(response).to be_successful
      expect_inertia.to render_component "Devise/Invitations/Edit"
    end
  end

  describe "POST /users/password" do
    it "sends reset instructions for a known email" do
      user = create(:user, email: "reset.request@example.com")

      expect {
        post user_password_path, params: { user: { email: user.email } }
      }.to change { ActionMailer::Base.deliveries.size }.by(1)

      expect(response).to be_redirect
      expect(user.reload.reset_password_token).to be_present
    end
  end

  describe "GET /users/invitation/new" do
    it "redirects a signed-in administrator to people settings" do
      sign_in create(:user, :admin)

      get new_user_invitation_url

      expect(response).to redirect_to(settings_people_path)
    end
  end

  describe "POST /users/invitation" do
    it "forbids creating an invitation from the Devise form" do
      sign_in create(:user, :admin)

      post user_invitation_path, params: { user: { email: "invite.blocked@example.com" } }

      expect(response).to have_http_status(:forbidden)
    end
  end

  describe "GET /users/invitation/remove" do
    it "removes a pending invitation" do
      admin = create(:user, :admin)
      result = People::Invite.call(
        invited_by: admin,
        person: create(:person),
        email: "invite.remove@example.com",
      )
      invited = result.user

      get remove_user_invitation_url, params: { invitation_token: invited.raw_invitation_token }

      expect(response).to be_redirect
      expect(User.find_by(id: invited.id)&.invitation_pending?).not_to be(true)
    end
  end

  describe "GET /users/unlock/new" do
    it "renders the unlock request page" do
      get new_user_unlock_url

      expect(response).to be_successful
      expect_inertia.to render_component "Devise/Unlocks/New"
    end
  end

  describe "POST /users/unlock" do
    it "sends unlock instructions for a locked account" do
      user = create(:user, email: "unlock.request@example.com")
      user.lock_access!(send_instructions: false)

      expect {
        post user_unlock_path, params: { user: { email: user.email } }
      }.to change { ActionMailer::Base.deliveries.size }.by(1)

      expect(response).to be_redirect
      expect(user.reload.unlock_token).to be_present
    end
  end

  describe "GET /users/unlock" do
    it "unlocks the account from the token" do
      user = create(:user, email: "unlock.show@example.com")
      user.lock_access!(send_instructions: false)
      raw_token = user.send_unlock_instructions

      get user_unlock_url(unlock_token: raw_token)

      expect(response).to be_redirect
      expect(user.reload).not_to be_access_locked
    end
  end

  describe "PUT /users/invitation" do
    it "accepts the invitation and signs the user in" do
      admin = create(:user, :admin)
      result = People::Invite.call(
        invited_by: admin,
        person: create(:person),
        email: "accept.update@example.com",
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
