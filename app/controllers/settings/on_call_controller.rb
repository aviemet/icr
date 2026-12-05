class Settings::OnCallController < ApplicationController
  include SettingsAccess

  strong_params :on_call, permit: [
    :on_call_enabled,
    :on_call_label,
    :on_call_rotation_starts_on,
    :on_call_duration_days,
    :on_call_handoff_time,
    :on_call_phone_mode,
    :on_call_shared_phone,
    :on_call_auto_add_members,
    on_call_job_title_ids: [],
    on_call_requirement_ids: [],
    employee_ids: [],
  ]

  # @route GET /settings/on_call (settings_on_call)
  def show
    authorize Setting

    render inertia: "Settings/OnCall", props: {
      settings: -> { Setting.render },
      on_call: -> { OnCall::SettingsPanel.call },
    }
  end

  # @route PUT /settings/on_call (settings_on_call)
  # @route PATCH /settings/on_call (settings_on_call)
  def update
    authorize Setting, :update?

    permitted = on_call_params
    result = OnCall::UpdateSettings.call(
      attributes: permitted.except(:employee_ids).to_h,
      employee_ids: permitted[:employee_ids],
    )

    if result.success?
      redirect_back_or_to settings_on_call_path, success: t("settings.notices.updated")
    else
      redirect_back_or_to settings_on_call_path, alert: t("settings.errors.update_failed"), inertia: { errors: errors_for(result.errors) }
    end
  end

  private

  def errors_for(messages)
    ActiveModel::Errors.new(Setting).tap do |errors|
      messages.each { |message| errors.add(:base, message) }
    end
  end
end
