class Mar::MedPassesController < Mar::BaseController
  # @route GET /med_pass (med_pass)
  def show
    authorize Mar::Administration, :med_pass?

    payload = Mar::MedPassPayload.new(user: current_user, requested_slug: params[:client].presence, step_up:)
    client = payload.selected_client
    if client
      SensitiveAccessEvent.record!(user: current_user, action: "mar_show", record: client, request:, metadata: { "surface" => "med_pass" })
    end

    render inertia: "Mar/MedPass", props: {
      med_pass: -> { payload.call },
    }
  end
end
