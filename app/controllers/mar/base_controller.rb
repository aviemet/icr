class Mar::BaseController < ApplicationController
  require_feature :medication_administration

  private

  def step_up
    @step_up ||= Auth::StepUp.new(user: current_user, session:, request:)
  end

  def current_employee
    current_user&.person&.employee
  end

  def redirect_back_with(result_errors, fallback:, notice: nil)
    if result_errors.present?
      redirect_back_or_to fallback, inertia: { errors: result_errors }
    else
      redirect_back_or_to fallback, notice:
    end
  end
end
