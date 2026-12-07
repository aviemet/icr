require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/clients/:slug/shift_templates", type: :request do
  login_user(:admin)

  around do |example|
    gap_alerts_enabled = Setting.schedule_gap_alerts_enabled
    overtime_alerts_enabled = Setting.schedule_overtime_alerts_enabled
    Setting.schedule_gap_alerts_enabled = false
    Setting.schedule_overtime_alerts_enabled = false
    example.run
  ensure
    Setting.schedule_gap_alerts_enabled = gap_alerts_enabled
    Setting.schedule_overtime_alerts_enabled = overtime_alerts_enabled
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
    end
  end

  describe "POST /create" do
    it "creates a template for the client and redirects to edit" do
      expect {
        post client_shift_templates_url(client_record), params: {
          shift_template: { name: "Morning Week" },
        }
      }.to change(client_record.shift_templates, :count).by(1)

      template = client_record.shift_templates.order(:created_at).last
      expect(response).to redirect_to(edit_client_shift_template_url(client_record, template))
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

      expect(response).to redirect_to(edit_client_shift_template_url(client_record, template))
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
      expect(starts).to eq([Date.new(2030, 1, 8), Date.new(2030, 1, 15)])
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
