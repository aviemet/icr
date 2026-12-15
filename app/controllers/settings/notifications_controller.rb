class Settings::NotificationsController < ApplicationController
  include SettingsAccess
  include SettingsPersistence
  strong_params :settings, permit: Setting.editable_keys

  # @route GET /settings/notifications (settings_notifications)
  def show
    render_settings_page("Settings/Notifications")
  end

  # @route PUT /settings/notifications (settings_notifications)
  # @route PATCH /settings/notifications (settings_notifications)
  def update
    persist_settings(redirect_path: settings_notifications_path)
  end
end
