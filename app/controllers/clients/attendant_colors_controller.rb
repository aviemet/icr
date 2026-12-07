class Clients::AttendantColorsController < Clients::BaseController
  # @route PATCH /clients/:client_slug/attendant_colors (client_attendant_colors)
  # @route PUT /clients/:client_slug/attendant_colors (client_attendant_colors)
  def update
    authorize_client_update!

    Clients::AttendantColors::Toggle.call(
      client: client,
      enabled: ActiveModel::Type::Boolean.new.cast(params.require(:custom_attendant_colors)),
    )

    redirect_to_client_tab("care", section: "attendants")
  end
end
