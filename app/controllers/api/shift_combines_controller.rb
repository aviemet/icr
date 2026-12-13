class Api::ShiftCombinesController < Api::ApiController
  # @route POST /api/shift_combines (api_shift_combines)
  def create
    authorize Calendar::Event, :create?

    earlier = Shift.find(params.expect(:earlier_shift_id))
    later = Shift.find(params.expect(:later_shift_id))

    if Shifts::Combine.call(earlier: earlier, later: later)
      render json: earlier.calendar_event.reload.render, status: :ok
    else
      render json: { errors: { base: I18n.t("views.shift_templates.combine.failed") } }, status: :unprocessable_content
    end
  end
end
