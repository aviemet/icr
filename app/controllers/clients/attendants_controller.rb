class Clients::AttendantsController < Clients::BaseController
  expose :clients_attendant, model: ClientsAttendant, scope: -> { client.clients_attendants }

  strong_params :clients_attendant, permit: [:attendant_id, :starts_at, :role, :color]

  # @route POST /clients/:client_slug/attendants (client_attendants)
  def create
    authorize_client_update!
    clients_attendant.assign_attributes(clients_attendant_params)

    if clients_attendant.save
      redirect_to_client_tab("care", section: "attendants")
    else
      redirect_to client_path(client, tab: "care", section: "attendants"),
        inertia: { errors: clients_attendant.errors }
    end
  end

  # @route PATCH /clients/:client_slug/attendants/:id (client_attendant)
  # @route PUT /clients/:client_slug/attendants/:id (client_attendant)
  def update
    authorize_client_update!

    if clients_attendant.update(clients_attendant_params)
      redirect_to_client_tab("care", section: "attendants")
    else
      redirect_to client_path(client, tab: "care", section: "attendants"),
        inertia: { errors: clients_attendant.errors }
    end
  end

  # @route DELETE /clients/:client_slug/attendants/:id (client_attendant)
  def destroy
    authorize_client_update!
    clients_attendant.destroy!
    redirect_to_client_tab("care", section: "attendants")
  end
end
