require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/clients/:slug/shift_templates", type: :request do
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

  def client_record
    @client_record ||= create(:client)
  end

  def create_template
    create(:shift_template, client: client_record, name: "Weekdays")
  end

  describe "GET /new" do
    it "renders the new template page" do
      get new_client_shift_template_url(client_record)
      expect(response).to be_successful
      expect(inertia.component).to eq("Clients/ShiftTemplates/New")
      expect(inertia.props.dig("client", "slug")).to eq(client_record.slug)
      expect(inertia.props.dig("client", "full_name")).to eq(client_record.full_name)
      expect(inertia.props["client"]).not_to have_key("allergies")
    end
  end

  describe "GET /edit" do
    it "renders the edit page with entries lockstep to the template" do
      template = create_template
      entry = create(:shift_template_entry, shift_template: template)

      get edit_client_shift_template_url(client_record, template)
      expect(response).to be_successful
      expect(inertia.component).to eq("Clients/ShiftTemplates/Edit")

      props = inertia.props
      expect(props.dig("shift_template", "id")).to eq(template.id)
      entry_ids = props.dig("shift_template", "shift_template_entries").pluck("id")
      expect(entry_ids).to eq([entry.id])
      serialized_employee = props.dig("shift_template", "shift_template_entries", 0, "employee")
      expect(serialized_employee["id"]).to eq(entry.employee_id)
      expect(serialized_employee["first_name"]).to eq(entry.employee.first_name)
      expect(serialized_employee["last_name"]).to eq(entry.employee.last_name)
    end
  end

  describe "POST /create" do
    it "creates a template for the client and redirects to the templates tab" do
      expect {
        post client_shift_templates_url(client_record), params: {
          shift_template: { name: "Morning Week" },
        }
      }.to change(client_record.shift_templates, :count).by(1)

      expect(response).to redirect_to(client_url(client_record, tab: "templates"))
    end
  end

  describe "PATCH /update" do
    it "updates nested entries" do
      template = create_template
      service_type = ServiceType.find_by(slug: "regular") || create(:service_type, :system)
      employee = create(:employee, :employed)

      patch client_shift_template_url(client_record, template), params: {
        shift_template: {
          name: "Updated Week",
          shift_template_entries_attributes: [
            {
              employee_id: employee.id,
              day_of_week: 0,
              starts_at: "09:00",
              ends_at: "17:00",
              service_type_id: service_type.id,
            },
          ],
        },
      }

      expect(response).to redirect_to(client_url(client_record, tab: "templates"))
      template.reload
      expect(template.name).to eq("Updated Week")
      expect(template.shift_template_entries.count).to eq(1)
      expect(template.shift_template_entries.sole.day_of_week).to eq(0)
    end
  end

  describe "POST /apply" do
    it "creates discrete shifts for each selected week" do
      Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
      employee = create(:employee, :employed)
      create(:clients_attendant, client: client_record, attendant: employee)
      template = create_template
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1)

      monday = Date.new(2030, 1, 7)

      expect {
        post apply_client_shift_template_url(client_record, template), params: {
          week_starts: [monday, monday + 7.days],
        }
      }.to change(Shift, :count).by(2)

      expect(response).to redirect_to(schedule_client_url(client_record))
      starts = Shift.joins(:calendar_event).order("calendar_events.starts_at").map { |shift| shift.calendar_event.starts_at.to_date }
      expect(starts).to eq([Date.new(2030, 1, 7), Date.new(2030, 1, 14)])
    end

    it "returns to the schedule URL the apply started from" do
      Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
      employee = create(:employee, :employed)
      create(:clients_attendant, client: client_record, attendant: employee)
      template = create_template
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1)

      monday = Date.new(2030, 1, 7)
      schedule_url = schedule_client_url(client_record, date: monday, view: "week")

      post apply_client_shift_template_url(client_record, template),
        params: { week_starts: [monday] },
        headers: { "HTTP_REFERER" => schedule_url }

      expect(response).to redirect_to(schedule_url)
    end

    it "creates nothing when a selected week already has a client shift" do
      Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
      employee = create(:employee, :employed)
      create(:clients_attendant, client: client_record, attendant: employee)
      template = create_template
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 1)

      monday = Date.new(2030, 1, 7)
      existing_event = create(
        :calendar_event,
        starts_at: (monday + 3.days).in_time_zone.change(hour: 9),
        ends_at: (monday + 3.days).in_time_zone.change(hour: 11),
      )
      create(:shift, employee: employee, calendar_event: existing_event)
      create(:event_participant, calendar_event: existing_event, participant: client_record)

      expect {
        post apply_client_shift_template_url(client_record, template), params: {
          week_starts: [monday],
        }
      }.not_to change(Shift, :count)

      expect(response).to redirect_to(schedule_client_url(client_record))
    end

    it "rejects an overtime apply without an explanation" do
      Setting.schedule_overtime_alerts_enabled = true
      Setting.overtime_daily_hours = 8
      Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
      employee = create(:employee, :employed)
      create(:clients_attendant, client: client_record, attendant: employee)
      template = create_template
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 0, starts_at: "08:00:00", ends_at: "18:00:00")

      monday = Date.new(2030, 1, 7)

      expect {
        post apply_client_shift_template_url(client_record, template), params: {
          week_starts: [monday],
        }
      }.not_to change(Shift, :count)

      expect(response).to redirect_to(schedule_client_url(client_record))
    ensure
      Setting.schedule_overtime_alerts_enabled = false
    end
  end

  describe "POST /preview" do
    def enable_overtime_alerts
      Setting.schedule_overtime_alerts_enabled = true
      Setting.overtime_daily_hours = 8
      Setting.overtime_weekly_hours = 40
      Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
    end

    it "reports overtime for the selected weeks and requires an explanation" do
      enable_overtime_alerts
      employee = create(:employee, :employed)
      create(:clients_attendant, client: client_record, attendant: employee)
      template = create_template
      create(:shift_template_entry, shift_template: template, employee: employee, day_of_week: 0, starts_at: "08:00:00", ends_at: "18:00:00")

      post preview_client_shift_template_url(client_record, template), params: {
        week_starts: [Date.new(2030, 1, 7)],
      }

      expect(response).to have_http_status(:ok)
      body = response.parsed_body
      expect(body["requires_explanation"]).to be(true)
      overtime = body["alerts"].find { |alert| alert["kind"] == "overtime" }
      expect(overtime["employee_name"]).to eq(employee.name)
      expect(overtime["overtime_hours"]).to eq(2.0)
      expect(overtime.dig("explanation", "period_hours_after")).to eq(10.0)
    ensure
      Setting.schedule_overtime_alerts_enabled = false
    end

    it "reports engine overtime for a 38-hour weekly pattern" do
      enable_overtime_alerts
      employee = create(:employee, :employed)
      create(:clients_attendant, client: client_record, attendant: employee)
      template = create_template
      [1, 2, 3, 4, 5].each do |day_of_week|
        create(
          :shift_template_entry,
          shift_template: template,
          employee: employee,
          day_of_week: day_of_week,
          starts_at: "09:00:00",
          ends_at: "15:00:00",
        )
      end
      [1, 3].each do |day_of_week|
        create(
          :shift_template_entry,
          shift_template: template,
          employee: employee,
          day_of_week: day_of_week,
          starts_at: "18:00:00",
          ends_at: "22:00:00",
        )
      end

      monday = Date.new(2030, 1, 7)
      post preview_client_shift_template_url(client_record, template), params: {
        week_starts: [monday],
      }

      expect(response).to have_http_status(:ok)
      body = response.parsed_body
      overtime = body["alerts"].find { |alert| alert["kind"] == "overtime" }
      expect(body["requires_explanation"]).to be(true)
      expect(overtime["employee_name"]).to eq(employee.name)
      expect(overtime["overtime_hours"]).to eq(4.0)
      expect(overtime.dig("explanation", "period_hours_after")).to eq(38.0)
      expect(overtime.dig("explanation", "triggers").sum { |row| row["overtime_hours"] }).to eq(4.0)
    ensure
      Setting.schedule_overtime_alerts_enabled = false
    end
  end

  describe "DELETE /destroy" do
    it "destroys the template" do
      template = create_template
      expect {
        delete client_shift_template_url(client_record, template)
      }.to change(ShiftTemplate, :count).by(-1)
    end
  end
end
