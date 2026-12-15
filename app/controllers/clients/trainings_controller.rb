class Clients::TrainingsController < Clients::BaseController
  include NestedTabCrud

  expose :clients_training, model: ClientsTraining, scope: -> { client.clients_trainings }

  strong_params :clients_training, permit: [:training_id, :required]

  # @route POST /clients/:client_slug/trainings (client_trainings)
  def create
    nested_tab_create
  end

  # @route PATCH /clients/:client_slug/trainings/:id (client_training)
  # @route PUT /clients/:client_slug/trainings/:id (client_training)
  def update
    nested_tab_update
  end

  # @route DELETE /clients/:client_slug/trainings/:id (client_training)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    clients_training
  end

  def nested_tab_params
    clients_training_params
  end

  def nested_tab_path
    client_path(client, tab: "trainings")
  end

  def authorize_nested_owner_update!
    authorize_client_update!
  end
end
