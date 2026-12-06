class Settings::CalendarsController < ApplicationController
  include SettingsAccess
  include SettingsPersistence
  strong_params :settings, permit: Setting.editable_keys

  # @route GET /settings/calendar (settings_calendar)
  def show
    authorize Setting

    render inertia: "Settings/Calendar", props: {
      settings: -> { Setting.render },
      coverage_categories: -> { Category.type("Calendar::Event").where.not(name: "Shift").order(:name).render },
    }
  end

  # @route PATCH /settings/calendar (settings_calendar)
  # @route PUT /settings/calendar (settings_calendar)
  def update
    authorize Setting
    persist_settings(redirect_path: settings_calendar_path)
  end
end
