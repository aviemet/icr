class Settings::EvvController < ApplicationController
  include SettingsAccess
  include SettingsPersistence

  strong_params :settings, permit: [
    :evv_geofence_radius_meters,
    :evv_early_clock_in_minutes,
    :evv_variance_threshold_minutes,
    evv_revision_reasons: [],
  ]

  # @route GET /settings/payroll/evv (settings_payroll_evv)
  def show
    authorize company

    render_settings_page("Settings/Payroll/Evv")
  end

  # @route PUT /settings/payroll/evv (settings_payroll_evv)
  # @route PATCH /settings/payroll/evv (settings_payroll_evv)
  def update
    authorize company, :update?
    persist_settings(redirect_path: settings_payroll_evv_path)
  end

  private

  def company
    @company ||= Company.instance
  end
end
