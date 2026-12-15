require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Api::Employees", type: :request do
  login_user(:admin)

  describe "GET /options" do
    it "returns option data for all employees" do
      employees = create_list(:employee, 2)

      get api_employees_options_url
      expect(response).to be_successful

      json = response.parsed_body
      slugs = employees.map(&:slug)

      expect(json).not_to be_empty
      expect(json.pluck("slug")).to include(*slugs)
    end
  end

  describe "GET /api/employees/:slug/schedule" do
    it "returns schedule rows for the employee" do
      employee = create(:employee, :employed)
      starts_at = Time.zone.local(2026, 11, 18, 9, 0, 0)
      event = create(:calendar_event, starts_at: starts_at, ends_at: starts_at + 8.hours)
      create(:shift, employee: employee, calendar_event: event)

      get api_employee_schedule_url(employee.slug), params: { view: "week", date: "2026-11-18" }

      expect(response).to be_successful
      json = response.parsed_body
      expect(json).to be_an(Array)
      expect(json.pluck("master_id")).to include(event.id)
    end
  end
end
