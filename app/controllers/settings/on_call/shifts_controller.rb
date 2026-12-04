class Settings::OnCall::ShiftsController < ApplicationController
  include SettingsAccess

  # @route POST /settings/on_call/shifts (settings_on_call_shifts)
  def create
    authorize Setting, :update?

    respond_to_result(OnCall::Shifts::Assign.call(shift_params(:employee_id, :starts_at, :ends_at, :reason)))
  end

  # @route PATCH /settings/on_call/shifts/:id (settings_on_call_shift)
  # @route PUT /settings/on_call/shifts/:id (settings_on_call_shift)
  def update
    authorize Setting, :update?

    period = OnCall::Period.find(params.expect(:id))
    respond_to_result(OnCall::Shifts::Update.call(period: period, attributes: shift_params(:starts_at, :ends_at)))
  end

  # @route DELETE /settings/on_call/shifts/:id (settings_on_call_shift)
  def destroy
    authorize Setting, :update?

    respond_to_result(OnCall::Shifts::Destroy.call(period: OnCall::Period.find(params.expect(:id))))
  end

  private

  def shift_params(*keys)
    params.expect(shift: keys).to_h
  end

  def respond_to_result(result)
    if result.success?
      redirect_back_or_to settings_on_call_path, success: t("settings.notices.updated")
    else
      redirect_back_or_to settings_on_call_path, alert: result.errors.each_value.first, inertia: { errors: result.errors }
    end
  end
end
