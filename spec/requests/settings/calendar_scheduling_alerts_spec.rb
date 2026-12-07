# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::CalendarSchedulingAlerts", type: :request do
  login_user(:admin)

  describe "GET /settings/calendar/scheduling_alerts" do
    it "renders the scheduling alerts settings page with current values" do
      Setting.schedule_gap_alerts_enabled = true
      Setting.schedule_gap_alert_minutes = 90
      Setting.schedule_overtime_alerts_enabled = true

      get settings_calendar_scheduling_alerts_url

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/Calendar/SchedulingAlerts"
      expect(inertia.props[:settings]).to include(
        schedule_gap_alerts_enabled: true,
        schedule_gap_alert_minutes: 90,
        schedule_overtime_alerts_enabled: true,
      )
    end
  end

  describe "PATCH /settings/calendar/scheduling_alerts" do
    it "persists turning gap and overtime alert toggles on and off via JSON payload" do
      Setting.schedule_gap_alerts_enabled = false
      Setting.schedule_gap_alert_minutes = 120
      Setting.schedule_overtime_alerts_enabled = false

      patch settings_calendar_scheduling_alerts_url,
        params: {
          settings: {
            schedule_gap_alerts_enabled: true,
            schedule_gap_alert_minutes: 90,
            schedule_overtime_alerts_enabled: true,
          },
        },
        as: :json

      expect(response).to redirect_to(settings_calendar_scheduling_alerts_path)
      expect(Setting.schedule_gap_alerts_enabled).to be(true)
      expect(Setting.schedule_gap_alert_minutes).to eq(90)
      expect(Setting.schedule_overtime_alerts_enabled).to be(true)

      patch settings_calendar_scheduling_alerts_url,
        params: {
          settings: {
            schedule_gap_alerts_enabled: false,
            schedule_gap_alert_minutes: 60,
            schedule_overtime_alerts_enabled: false,
          },
        },
        as: :json

      expect(response).to redirect_to(settings_calendar_scheduling_alerts_path)
      expect(Setting.schedule_gap_alerts_enabled).to be(false)
      expect(Setting.schedule_gap_alert_minutes).to eq(60)
      expect(Setting.schedule_overtime_alerts_enabled).to be(false)
    end
  end
end
