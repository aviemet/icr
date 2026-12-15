class SettingsController < ApplicationController
  include SettingsAccess
  include SettingsPersistence
  strong_params :settings, permit: Setting.editable_keys

  # @route GET /settings/general (settings_general)
  # @route GET /settings (settings)
  def show
    render_settings_page("Settings/General")
  end

  # @route PATCH /settings (settings)
  # @route PUT /settings (settings)
  def update
    persist_settings(strip_values: true)
  end
end
