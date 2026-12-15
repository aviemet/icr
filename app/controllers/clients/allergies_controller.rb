class Clients::AllergiesController < Clients::BaseController
  include NestedTabCrud

  expose :allergy, model: Client::Allergy, scope: -> { client.allergies }

  strong_params :allergy, permit: [:name, :severity, :reaction, :notes, :active]

  # @route POST /clients/:client_slug/allergies (client_allergies)
  def create
    nested_tab_create
  end

  # @route PATCH /clients/:client_slug/allergies/:id (client_allergy)
  # @route PUT /clients/:client_slug/allergies/:id (client_allergy)
  def update
    nested_tab_update
  end

  # @route DELETE /clients/:client_slug/allergies/:id (client_allergy)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    allergy
  end

  def nested_tab_params
    allergy_params
  end

  def nested_tab_path
    client_path(client, tab: "medical")
  end

  def authorize_nested_owner_update!
    authorize_client_update!
  end
end
