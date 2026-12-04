require "rails_helper"

RSpec.describe "Settings people administrators", type: :request do
  let(:admin) { create(:user, :admin) }

  before { sign_in admin }

  def employee_with_login
    person = create(:employee, :employed).person
    People::Invite.call(invited_by: admin, person: person, email: Faker::Internet.email)
    person.reload
  end

  describe "POST /settings/people/:slug/administrator" do
    it "grants administrator to an employee with a login" do
      person = employee_with_login

      post administrator_settings_person_url(person)

      expect(response).to redirect_to(settings_person_path(person))
      expect(person.user.reload).to have_role(:admin)
    end

    it "does not grant administrator to a person without an employee record" do
      person = create(:person)
      People::Invite.call(invited_by: admin, person: person, email: Faker::Internet.email)

      post administrator_settings_person_url(person)

      expect(response).to redirect_to(settings_person_path(person))
      expect(person.user.reload).not_to have_role(:admin)
    end

    it "forbids non-admins from granting administrator" do
      person = employee_with_login
      sign_out admin
      sign_in create(:user, :with_role, role: :employee)

      post administrator_settings_person_url(person)

      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
      expect(person.user.reload).not_to have_role(:admin)
    end
  end

  describe "DELETE /settings/people/:slug/administrator" do
    it "removes administrator from another administrator" do
      person = employee_with_login
      post administrator_settings_person_url(person)

      delete administrator_settings_person_url(person)

      expect(response).to redirect_to(settings_people_path)
      expect(person.user.reload).not_to have_role(:admin)
    end

    it "blocks removing the signed-in administrator's own access" do
      employee_admin = create(:user, :admin)
      create(:employee, :employed, person: employee_admin.person)
      sign_out admin
      sign_in employee_admin

      delete administrator_settings_person_url(employee_admin.person)

      expect(response).to redirect_to(settings_people_path)
      expect(employee_admin.reload).to have_role(:admin)
    end
  end

  describe "GET /settings/people/:slug can_grant_administrator" do
    it "is true for an employee with a login who is not an administrator" do
      person = employee_with_login

      get settings_person_url(person)

      expect(inertia.props[:can_grant_administrator]).to be(true)
    end

    it "is false for a person who is not an employee" do
      person = create(:person)
      People::Invite.call(invited_by: admin, person: person, email: Faker::Internet.email)

      get settings_person_url(person)

      expect(inertia.props[:can_grant_administrator]).to be(false)
    end

    it "is false once the employee is already an administrator" do
      person = employee_with_login
      post administrator_settings_person_url(person)

      get settings_person_url(person)

      expect(inertia.props[:can_grant_administrator]).to be(false)
    end
  end
end
