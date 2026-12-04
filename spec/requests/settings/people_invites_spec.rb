require "rails_helper"

RSpec.describe "Settings people invites", type: :request do
  let(:admin) { create(:user, :admin) }

  before { sign_in admin }

  describe "routing" do
    it "does not define a bare-person invite route" do
      expect {
        Rails.application.routes.recognize_path("/settings/people/invite", method: :post)
      }.to raise_error(ActionController::RoutingError)
    end
  end

  describe "POST /settings/people/:slug/invite" do
    it "invites an existing person to login without granting administrator" do
      person = create(:person)

      post invite_settings_person_url(person), params: {
        invite: { email: "login.later@example.com" },
      }

      expect(response).to redirect_to(settings_person_path(person))
      expect(person.reload.user).to be_invitation_pending
      expect(person.user).not_to have_role(:admin)
    end
  end

  describe "as a non-admin" do
    before do
      sign_out admin
      sign_in create(:user, :with_role, role: :employee)
    end

    it "forbids sending an invite" do
      person = create(:person)

      expect {
        post invite_settings_person_url(person), params: {
          invite: { email: "blocked@example.com" },
        }
      }.not_to change(User, :count)

      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
    end
  end

  describe "POST /settings/people/:slug/invite/resend" do
    it "resends a pending invitation" do
      person = create(:person)
      People::Invite.call(invited_by: admin, person: person, email: "resend.me@example.com")

      expect {
        post resend_invite_settings_person_url(person)
      }.to change { ActionMailer::Base.deliveries.count }.by(1)

      expect(response).to redirect_to(settings_person_path(person))
    end
  end

  describe "GET /settings/people/:slug" do
    it "offers login invite for a person without a user" do
      person = create(:person)

      get settings_person_url(person)

      expect(response).to be_successful
      expect(inertia.props[:login_invite]).to be_present
    end

    it "includes invitation_pending on account security and hides login invite once a login exists" do
      person = create(:person)
      People::Invite.call(invited_by: admin, person: person, email: "pending.show@example.com")

      get settings_person_url(person)

      expect(response).to be_successful
      expect(inertia.props[:account_security]).to include(
        invitation_pending: true,
        email: "pending.show@example.com",
      )
      expect(inertia.props[:login_invite]).to be_nil
    end
  end
end
