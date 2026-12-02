require "rails_helper"

RSpec.describe "Settings people invites", type: :request do
  let(:admin) { create(:user, :admin) }

  before { sign_in admin }

  describe "GET /settings/people/invite" do
    it "renders the invite form" do
      get invite_settings_people_url

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/People/Invite"
    end
  end

  describe "POST /settings/people/invite" do
    it "creates an administrator person and redirects to show" do
      expect {
        post invite_settings_people_url, params: {
          invite: {
            first_name: "Ivy",
            last_name: "Invitee",
            email: "ivy.invitee@example.com",
          },
        }
      }.to change(Person, :count).by(1)
        .and change(User, :count).by(1)

      person = Person.order(:created_at).last
      expect(response).to redirect_to(settings_person_path(person))
      expect(person.user).to be_invitation_pending
      expect(person.user).to have_role(:admin)
      expect(person.employee).to be_nil
    end
  end

  describe "as a non-admin" do
    before do
      sign_out admin
      sign_in create(:user, :with_role, role: :employee)
    end

    it "forbids sending an invite" do
      expect {
        post invite_settings_people_url, params: {
          invite: { first_name: "Ivy", last_name: "Invitee", email: "blocked@example.com" },
        }
      }.not_to change(User, :count)

      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
    end

  end

  describe "GET /settings/people index" do
    it "exposes the invite action to admins" do
      get settings_people_url

      expect(inertia.props[:can_invite]).to be(true)
    end

    it "hides the invite action from employees with index access" do
      job_title = create(:job_title)
      job_title.add_role(:index, Person)
      employee = create(:employee, :employed)
      employee.assign_job_title(job_title)
      sign_out admin
      sign_in create(:user, person: create(:person, employee: employee))

      get settings_people_url

      expect(inertia.props[:can_invite]).to be(false)
    end
  end

  describe "POST /settings/people/:slug/invite" do
    it "invites an existing person to login" do
      person = create(:person)

      post invite_settings_person_url(person), params: {
        invite: {
          email: "login.later@example.com",
          account_type: "administrator",
        },
      }

      expect(response).to redirect_to(settings_person_path(person))
      expect(person.reload.user).to be_invitation_pending
      expect(person.user).to have_role(:admin)
    end
  end

  describe "POST /settings/people/:slug/invite/resend" do
    it "resends a pending invitation" do
      result = People::Invite.call(
        invited_by: admin,
        email: "resend.me@example.com",
        account_type: "administrator",
        first_name: "Re",
        last_name: "Send",
      )
      person = result.person

      expect {
        post resend_invite_settings_person_url(person)
      }.to change { ActionMailer::Base.deliveries.count }.by(1)

      expect(response).to redirect_to(settings_person_path(person))
    end
  end

  describe "GET /settings/people/:slug" do
    it "includes login invite props when the person has no user" do
      person = create(:person)

      get settings_person_url(person)

      expect(response).to be_successful
      expect(inertia.props[:login_invite]).to include(
        needs_account_type: true,
      )
    end

    it "includes invitation_pending on account security" do
      result = People::Invite.call(
        invited_by: admin,
        email: "pending.show@example.com",
        account_type: "administrator",
        first_name: "Pending",
        last_name: "Show",
      )

      get settings_person_url(result.person)

      expect(response).to be_successful
      expect(inertia.props[:account_security]).to include(
        invitation_pending: true,
        email: "pending.show@example.com",
      )
    end
  end
end
