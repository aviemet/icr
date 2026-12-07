# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Api::ScheduleAlerts", type: :request do
  login_user(:admin)

  around do |example|
    Setting.schedule_gap_alerts_enabled = true
    Setting.schedule_gap_alert_minutes = 120
    example.run
  ensure
    Setting.schedule_gap_alerts_enabled = false
  end

  it "previews gap alerts for a draft shift" do
    employee = create(:employee, :employed)
    client = create(:client)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    create_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    post api_schedule_alerts_url, params: {
      calendar_event: {
        starts_at: ends_at + 15.minutes,
        ends_at: ends_at + 4.hours,
        shift_attributes: { employee_id: employee.id },
        event_participants_attributes: [
          { participant_type: "Client", participant_id: client.id },
        ],
      },
    }

    expect(response).to have_http_status(:ok)
    body = response.parsed_body
    expect(body["requires_explanation"]).to be(true)
    expect(body["alerts"].first["kind"]).to eq("gap")
  end
end
