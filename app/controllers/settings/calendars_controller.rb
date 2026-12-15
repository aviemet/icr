class Settings::CalendarsController < ApplicationController
  include SettingsAccess
  include SettingsPersistence
  strong_params :settings, permit: Setting.editable_keys

  # @route GET /settings/calendar (settings_calendar)
  def show
    render_settings_page("Settings/Calendar")
  end

  # @route PATCH /settings/calendar (settings_calendar)
  # @route PUT /settings/calendar (settings_calendar)
  def update
    persist_settings(fallback_path: settings_calendar_path)
  end
end
