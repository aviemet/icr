# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Api::ScheduleAlerts", type: :request do
  login_user(:admin)

  around do |example|
    Setting.schedule_gap_alerts_enabled = true
    Setting.schedule_gap_alert_minutes = 120
    Setting.schedule_overtime_alerts_enabled = false
    example.run
  ensure
    Setting.schedule_gap_alerts_enabled = false
  end

  def preview_gap(employee:, neighbor_client:, draft_client:)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    create_shift_event(
      employee: employee,
      client: neighbor_client,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    post api_schedule_alerts_url, params: {
      calendar_event: {
        starts_at: ends_at + 15.minutes,
        ends_at: ends_at + 4.hours,
        shift_attributes: { employee_id: employee.id },
        event_participants_attributes: [
          { participant_type: "Client", participant_id: draft_client.id },
        ],
      },
    }
  end

  it "previews gap alerts for a draft shift with a different client" do
    employee = create(:employee, :employed)

    preview_gap(employee: employee, neighbor_client: create(:client), draft_client: create(:client))

    expect(response).to have_http_status(:ok)
    body = response.parsed_body
    expect(body["requires_explanation"]).to be(false)
    expect(body["alerts"].first["kind"]).to eq("gap")
  end

  it "previews overtime alerts with the explanation payload" do
    Setting.schedule_overtime_alerts_enabled = true
    Setting.overtime_daily_hours = 8
    employee = create(:employee, :employed)
    client = create(:client)
    day = Time.zone.parse("2026-11-16 09:00")
    create_shift_event(employee: employee, client: client, starts_at: day, ends_at: day + 8.hours)

    post api_schedule_alerts_url, params: {
      calendar_event: {
        starts_at: day + 9.hours,
        ends_at: day + 13.hours,
        shift_attributes: { employee_id: employee.id },
        event_participants_attributes: [
          { participant_type: "Client", participant_id: client.id },
        ],
      },
    }

    expect(response.parsed_body["requires_explanation"]).to be(true)
    alert = response.parsed_body["alerts"].find { |entry| entry["kind"] == "overtime" }
    expect(alert["explanation"]).to include("policy" => "standard", "period_hours_before" => 8.0, "period_hours_after" => 12.0)
    expect(alert["explanation"]["triggers"].pluck("rule")).to eq(["daily"])
  ensure
    Setting.schedule_overtime_alerts_enabled = false
  end

  it "previews no gap alert when the neighboring shift is the same client" do
    employee = create(:employee, :employed)
    client = create(:client)

    preview_gap(employee: employee, neighbor_client: client, draft_client: client)

    expect(response).to have_http_status(:ok)
    body = response.parsed_body
    expect(body["requires_explanation"]).to be(false)
    expect(body["alerts"]).to eq([])
  end
end
