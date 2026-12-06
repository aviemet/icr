require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Api::Clients", type: :request do
  login_user(:admin)

  describe "GET /options" do
    it "returns option data for all clients" do
      clients = create_list(:client, 2)

      get api_clients_options_url
      expect(response).to be_successful

      json = response.parsed_body
      slugs = clients.map(&:slug)

      expect(json).not_to be_empty
      expect(json.pluck("slug")).to include(*slugs)
    end
  end

  describe "GET /api/clients/:slug/schedule/coverage" do
    it "returns the 24-hour toggle and the end of the last scheduled coverage" do
      client = create(:client)
      ends_at = Time.zone.local(2026, 11, 18, 16, 0, 0)
      event = create(:calendar_event, starts_at: ends_at - 8.hours, ends_at: ends_at)
      create(:event_participant, calendar_event: event, participant: client)
      create(:shift, calendar_event: event)

      get api_client_schedule_coverage_url(client.slug)

      expect(response).to be_successful
      expect(response.parsed_body).to eq(
        "client_id" => client.id,
        "requires_24_hour_coverage" => true,
        "coverage_scheduled_through" => ends_at.iso8601,
      )
    end
  end

  describe "GET /api/clients/:slug/schedule" do
    it "returns expanded recurring non-shift occurrences for the requested range" do
      client = create(:client)
      master = create(
        :calendar_event,
        starts_at: Time.zone.local(2026, 10, 1, 9, 0, 0),
        ends_at: Time.zone.local(2026, 10, 1, 17, 0, 0),
      )
      create(
        :calendar_recurring_pattern,
        calendar_event: master,
        recurring_type: :weekly,
        offset: 1,
        day_of_week: 1,
        end_date: nil,
        max_occurrences: nil,
      )
      create(:event_participant, calendar_event: master, participant: client)

      get api_client_schedule_url(client), params: { view: "month", date: "2026-11-22" }

      expect(response).to be_successful
      json = response.parsed_body
      expect(json.length).to be >= 3
      expect(json).to all(include("master_id" => master.id, "is_recurring" => true))
      expect(json.map { |row| Time.zone.parse(row["starts_at"]).to_date }).to include(
        Date.new(2026, 11, 16),
        Date.new(2026, 11, 23),
        Date.new(2026, 11, 30),
      )
    end
  end

  describe "GET /api/clients/:slug/attendant_options" do
    it "returns facets, candidate employees, and assigned fulfillment" do
      client = create(:client)
      training = create(:training, name: "Client Protocol")
      requirement = create(:requirement, :for_client, scope: client, name: "Protocol")
      create(:requirement_item, requirement: requirement, fulfillable: training)

      eligible = create(:employee, :employed)
      create(:employees_training, :completed, employee: eligible, training: training)
      assigned = create(:employee, :employed)
      create(:employees_training, :completed, employee: assigned, training: training)
      create(:clients_attendant, client: client, attendant: assigned)
      blocked = create(:employee, :employed)

      get api_client_attendant_options_url(client)

      expect(response).to be_successful
      json = response.parsed_body
      employee_ids = json.fetch("employees").map { |row| row.fetch("id") }
      assigned_ids = json.fetch("assigned").map { |row| row.fetch("id") }

      expect(json.dig("facets", "requirements")).to contain_exactly(
        hash_including("id" => requirement.id.to_s, "name" => "Protocol"),
      )
      expect(json.dig("facets", "trainings")).to contain_exactly(
        hash_including("id" => training.id.to_s, "name" => "Client Protocol"),
      )
      expect(employee_ids).to include(eligible.id.to_s)
      expect(employee_ids).to include(blocked.id.to_s)
      expect(employee_ids).not_to include(assigned.id.to_s)
      expect(assigned_ids).to eq([assigned.id.to_s])

      assigned_row = json.fetch("assigned").find { |row| row.fetch("id") == assigned.id.to_s }
      expect(assigned_row.fetch("met_training_ids")).to eq([training.id.to_s])

      blocked_row = json.fetch("employees").find { |row| row.fetch("id") == blocked.id.to_s }
      expect(blocked_row.fetch("unmet_names")).to eq(["Protocol"])
      expect(blocked_row.fetch("met_requirement_ids")).to eq([])
    end
  end
end
