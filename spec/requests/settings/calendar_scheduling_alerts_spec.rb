# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::CalendarSchedulingAlerts", type: :request do
  login_user(:admin)

  describe "GET /settings/calendar/scheduling_alerts" do
    it "renders the scheduling alerts settings page" do
      get settings_calendar_scheduling_alerts_url
      expect(response).to be_successful
      expect_inertia.to render_component "Settings/Calendar/SchedulingAlerts"
    end
  end

  describe "PATCH /settings/calendar/scheduling_alerts" do
    it "persists gap and overtime alert settings" do
      Setting.schedule_gap_alerts_enabled = false
      Setting.schedule_gap_alert_minutes = 120
      Setting.schedule_overtime_alerts_enabled = false

      patch settings_calendar_scheduling_alerts_url, params: {
        settings: {
          schedule_gap_alerts_enabled: true,
          schedule_gap_alert_minutes: 90,
          schedule_overtime_alerts_enabled: true,
        },
      }

      expect(response).to redirect_to(settings_calendar_scheduling_alerts_path)
      expect(Setting.schedule_gap_alerts_enabled).to be(true)
      expect(Setting.schedule_gap_alert_minutes).to eq(90)
      expect(Setting.schedule_overtime_alerts_enabled).to be(true)
    end
  end
end
