# frozen_string_literal: true

class StepUpsController < ApplicationController
  rate_limit to: 10, within: 5.minutes, only: :create, with: -> {
    render json: { verified: false, error: I18n.t("medications.step_up.rate_limited") }, status: :too_many_requests
  }

  # @route GET /step_up (step_up)
  def show
    render json: step_up.payload
  end

  # @route POST /step_up/options (options_step_up)
  def options
    render json: step_up.passkey_options.as_json
  end

  # @route POST /step_up (step_up)
  def create
    verified = if params[:credential].present?
                 step_up.verify_passkey(params.require(:credential).permit!.to_h)
               else
                 step_up.verify_password(params[:password].to_s)
               end

    if verified
      render json: step_up.payload
    else
      render json: { verified: false, error: I18n.t("medications.step_up.failed") }, status: :unprocessable_content
    end
  end

  private

  def step_up
    @step_up ||= Auth::StepUp.new(user: current_user, session:, request:)
  end
end
