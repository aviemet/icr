require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::People", type: :request do
  login_user(:admin)

  describe "GET /index" do
    it "renders a successful response" do
      get settings_people_url

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/People/Index"
    end
  end

  describe "GET /show" do
    it "renders a successful response" do
      person = create(:person)

      get settings_person_url(person)

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/People/Show"
    end
  end

  describe "GET /index administrator flag" do
    it "marks only rows whose linked user holds the administrator role" do
      inviter = create(:user, :admin)
      administrator_person = create(:employee, :employed).person
      People::Invite.call(invited_by: inviter, person: administrator_person, email: "admin.row@example.com")
      People::SetAdministrator.call(person: administrator_person.reload, actor: inviter, administrator: true)
      plain_person = create(:employee, :employed).person
      People::Invite.call(invited_by: inviter, person: plain_person, email: "plain.row@example.com")

      get settings_people_url

      rows = inertia.props[:people]
      admin_row = rows.find { |row| row[:id] == administrator_person.id }
      plain_row = rows.find { |row| row[:id] == plain_person.id }
      expect(admin_row[:administrator]).to be(true)
      expect(plain_row[:administrator]).to be(false)
      expect(admin_row).not_to have_key(:client)
      expect(admin_row).not_to have_key(:employee)
      expect(admin_row[:user]).to include(:email)
      expect(admin_row[:user]).not_to have_key(:person)
    end
  end

  describe "GET /edit" do
    it "renders a successful response" do
      person = create(:person)

      get edit_settings_person_url(person)

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/People/Edit"
    end
  end

  describe "PATCH /update" do
    it "updates the person and redirects to show" do
      person = create(:person, first_name: "Before")

      patch settings_person_url(person), params: { person: { first_name: "After" } }

      expect(response).to redirect_to(settings_person_url(person))
      expect(person.reload.first_name).to eq("After")
    end

    it "returns to the edit form when the person is invalid" do
      person = create(:person, first_name: "Before")

      patch settings_person_url(person), params: { person: { first_name: "" } }

      expect(response).to redirect_to(edit_settings_person_url(person))
      expect(person.reload.first_name).to eq("Before")
    end
  end

  describe "DELETE /destroy" do
    it "removes the person and redirects to the index" do
      person = create(:person)

      expect { delete settings_person_url(person) }.to change(Person, :count).by(-1)
      expect(response).to redirect_to(settings_people_url)
    end
  end
end
