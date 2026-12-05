class Settings::NotificationsController < ApplicationController
  include SettingsAccess
  include SettingsPersistence
  strong_params :settings, permit: Setting.editable_keys

  # @route GET /settings/notifications (settings_notifications)
  def show
    authorize Setting, :show?

    render inertia: "Settings/Notifications", props: {
      settings: -> { Setting.render },
    }
  end

  # @route PUT /settings/notifications (settings_notifications)
  # @route PATCH /settings/notifications (settings_notifications)
  def update
    authorize Setting, :update?
    persist_settings(redirect_path: settings_notifications_path)
  end
end
