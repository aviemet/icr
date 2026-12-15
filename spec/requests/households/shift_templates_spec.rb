require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/households/:slug/shift_templates", type: :request do
  login_user(:admin)

  around do |example|
    gap_alerts_enabled = Setting.schedule_gap_alerts_enabled
    overtime_alerts_enabled = Setting.schedule_overtime_alerts_enabled
    first_day_of_week = Setting.first_day_of_week
    Setting.schedule_gap_alerts_enabled = false
    Setting.schedule_overtime_alerts_enabled = false
    Setting.first_day_of_week = 0
    example.run
  ensure
    Setting.schedule_gap_alerts_enabled = gap_alerts_enabled
    Setting.schedule_overtime_alerts_enabled = overtime_alerts_enabled
    Setting.first_day_of_week = first_day_of_week
  end

  def household_record
    @household_record ||= create(:household)
  end

  def member_clients
    @member_clients ||= begin
      first_member = create(:client)
      second_member = create(:client)
      create(:households_client, household: household_record, client: first_member)
      create(:households_client, household: household_record, client: second_member)
      [first_member, second_member]
    end
  end

  describe "GET /new" do
    it "renders the new household template page" do
      member_clients
      get new_household_shift_template_url(household_record)
      expect(response).to be_successful
      expect(inertia.component).to eq("Households/ShiftTemplates/New")
      expect(inertia.props.dig("household", "slug")).to eq(household_record.slug)
      expect(inertia.props.dig("household", "name")).to eq(household_record.name)
      expect(inertia.props["household"]).not_to have_key("compliance_form_submissions")
      expect(inertia.props["household_members"].pluck("id")).to match_array(member_clients.map(&:id))
    end
  end

  describe "POST /create" do
    it "creates a household template and redirects to the templates tab" do
      member_clients
      expect {
        post household_shift_templates_url(household_record), params: {
          shift_template: { name: "Household Week" },
        }
      }.to change(household_record.shift_templates, :count).by(1)

      expect(response).to redirect_to(household_url(household_record, tab: "templates"))
    end
  end

  describe "GET /edit" do
    it "renders the edit household template page" do
      member_clients
      template = create(:shift_template, :household, household: household_record)

      get edit_household_shift_template_url(household_record, template)

      expect(response).to be_successful
      expect(inertia.component).to eq("Households/ShiftTemplates/Edit")
    end
  end

  describe "PATCH /update" do
    it "updates the household template name" do
      member_clients
      template = create(:shift_template, :household, household: household_record, name: "Old Week")

      patch household_shift_template_url(household_record, template), params: {
        shift_template: { name: "New Week" },
      }

      expect(template.reload.name).to eq("New Week")
      expect(response).to redirect_to(household_url(household_record, tab: "templates"))
    end
  end

  describe "DELETE /destroy" do
    it "destroys the household template" do
      member_clients
      template = create(:shift_template, :household, household: household_record)

      expect {
        delete household_shift_template_url(household_record, template)
      }.to change(household_record.shift_templates, :count).by(-1)

      expect(response).to redirect_to(household_url(household_record, tab: "templates"))
    end
  end

  describe "POST /preview" do
    it "returns preview alerts for the selected weeks" do
      employee = create(:employee, :employed)
      members = member_clients
      members.each { |member| create(:clients_attendant, client: member, attendant: employee) }
      template = create(:shift_template, :household, household: household_record)
      entry = create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1)
      entry.update!(client_ids: members.map(&:id))

      post preview_household_shift_template_url(household_record, template), params: {
        week_starts: [Date.new(2030, 1, 7)],
      }

      expect(response).to be_successful
      json = response.parsed_body
      expect(json).to have_key("alerts")
      expect(json).to have_key("requires_explanation")
    end
  end

  describe "POST /apply" do
    it "creates one shift covering the selected household members" do
      Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
      employee = create(:employee, :employed)
      members = member_clients
      members.each { |member| create(:clients_attendant, client: member, attendant: employee) }
      template = create(:shift_template, :household, household: household_record)
      entry = create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1)
      entry.update!(client_ids: members.map(&:id))

      monday = Date.new(2030, 1, 7)

      expect {
        post apply_household_shift_template_url(household_record, template), params: {
          week_starts: [monday],
        }
      }.to change(Shift, :count).by(1)

      expect(response).to redirect_to(schedule_household_url(household_record))
      expect(Shift.last.calendar_event.clients.map(&:id)).to match_array(members.map(&:id))
    end

    it "returns to the household schedule URL the apply started from" do
      employee = create(:employee, :employed)
      members = member_clients
      members.each { |member| create(:clients_attendant, client: member, attendant: employee) }
      template = create(:shift_template, :household, household: household_record)
      entry = create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1)
      entry.update!(client_ids: members.map(&:id))

      monday = Date.new(2030, 1, 7)
      schedule_url = schedule_household_url(household_record, date: monday, view: "week")

      post apply_household_shift_template_url(household_record, template),
        params: { week_starts: [monday] },
        headers: { "HTTP_REFERER" => schedule_url }

      expect(response).to redirect_to(schedule_url)
    end
  end
end
