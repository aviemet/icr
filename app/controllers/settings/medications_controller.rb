class Settings::MedicationsController < ApplicationController
  include SettingsAccess
  include SettingsPersistence

  require_feature :medication_administration

  MAR_KEYS = %i[
    mar_window_before_minutes
    mar_window_after_minutes
    mar_missed_after_minutes
    mar_escalate_on_call_minutes
    mar_late_entry_limit_hours
    mar_require_active_shift
    mar_witness_controlled_administration
    mar_prn_follow_up_minutes
    mar_refill_threshold_days
    mar_void_grace_minutes
    mar_reauthentication_minutes
    notifications_mar_due
    notifications_mar_overdue
    notifications_mar_missed
    notifications_mar_discrepancy
    notifications_mar_prn_follow_up
    notifications_mar_low_supply
  ].freeze

  # @route GET /settings/medications (settings_medications)
  def show
    render_settings_page(
      "Settings/Medications",
      requirement_options: -> { Requirement::Requirement.order(:name).map { |requirement| { value: requirement.id, label: requirement.name } } },
      pharmacies: -> { Pharmacy.ordered.render(:persisted) },
    )
  end

  # @route PUT /settings/medications (settings_medications)
  # @route PATCH /settings/medications (settings_medications)
  def update
    persist_settings(redirect_path: settings_medications_path)
  end

  private

  def settings_params
    @settings_params ||= begin
      attrs = params.expect(settings: [*MAR_KEYS, mar_requirement_ids: []])
      attrs[:mar_requirement_ids] = Array(attrs[:mar_requirement_ids]).compact_blank if attrs.key?(:mar_requirement_ids)
      attrs
    end
  end
end
