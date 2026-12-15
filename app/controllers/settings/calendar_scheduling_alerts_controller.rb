# frozen_string_literal: true

class Settings::CalendarSchedulingAlertsController < ApplicationController
  include SettingsAccess
  include SettingsPersistence
  strong_params :settings, permit: Setting.editable_keys

  # @route GET /settings/calendar/scheduling_alerts (settings_calendar_scheduling_alerts)
  def show
    render_settings_page("Settings/Calendar/SchedulingAlerts")
  end

  # @route PUT /settings/calendar/scheduling_alerts (settings_calendar_scheduling_alerts)
  # @route PATCH /settings/calendar/scheduling_alerts (settings_calendar_scheduling_alerts)
  def update
    persist_settings(redirect_path: settings_calendar_scheduling_alerts_path)
  end
end
