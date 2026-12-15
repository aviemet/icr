class Clients::DiagnosesController < Clients::BaseController
  include NestedTabCrud

  expose :diagnosis, model: Client::Diagnosis, scope: -> { client.diagnoses }

  strong_params :diagnosis, permit: [:name, :code, :diagnosed_on, :notes, :active, :doctor_id]

  # @route POST /clients/:client_slug/diagnoses (client_diagnoses)
  def create
    nested_tab_create
  end

  # @route PATCH /clients/:client_slug/diagnoses/:id (client_diagnosis)
  # @route PUT /clients/:client_slug/diagnoses/:id (client_diagnosis)
  def update
    nested_tab_update
  end

  # @route DELETE /clients/:client_slug/diagnoses/:id (client_diagnosis)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    diagnosis
  end

  def nested_tab_params
    diagnosis_params
  end

  def nested_tab_path
    client_path(client, tab: "medical")
  end

  def authorize_nested_owner_update!
    authorize_client_update!
  end
end
