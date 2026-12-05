class SettingsController < ApplicationController
  include SettingsAccess
  include SettingsPersistence
  strong_params :settings, permit: Setting.editable_keys

  # @route GET /settings/general (settings_general)
  # @route GET /settings (settings)
  def show
    authorize Setting

    render inertia: "Settings/General", props: {
      settings: -> { Setting.render },
    }
  end

  # @route PATCH /settings (settings)
  # @route PUT /settings (settings)
  def update
    authorize Setting
    persist_settings(strip_values: true)
  end
end
