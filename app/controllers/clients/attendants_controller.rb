class Clients::AttendantsController < Clients::BaseController
  include NestedTabCrud

  expose :clients_attendant, model: ClientsAttendant, scope: -> { client.clients_attendants }

  strong_params :clients_attendant, permit: [:attendant_id, :starts_at, :role, :color]

  # @route POST /clients/:client_slug/attendants (client_attendants)
  def create
    nested_tab_create
  end

  # @route PATCH /clients/:client_slug/attendants/:id (client_attendant)
  # @route PUT /clients/:client_slug/attendants/:id (client_attendant)
  def update
    nested_tab_update
  end

  # @route DELETE /clients/:client_slug/attendants/:id (client_attendant)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    clients_attendant
  end

  def nested_tab_params
    clients_attendant_params
  end

  def nested_tab_path
    client_path(client, tab: "care", section: "attendants")
  end

  def nested_tab_persist_errors?
    true
  end

  def authorize_nested_owner_update!
    authorize_client_update!
  end
end
