class Clients::EnrollmentsController < Clients::BaseController
  include NestedTabCrud

  expose :enrollment, model: Client::Enrollment, scope: -> { client.enrollments }

  strong_params :enrollment, permit: [:vendor_id, :starts_on, :ends_on, :notes]

  # @route POST /clients/:client_slug/enrollments (client_enrollments)
  def create
    nested_tab_create
  end

  # @route PATCH /clients/:client_slug/enrollments/:id (client_enrollment)
  # @route PUT /clients/:client_slug/enrollments/:id (client_enrollment)
  def update
    nested_tab_update
  end

  # @route DELETE /clients/:client_slug/enrollments/:id (client_enrollment)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    enrollment
  end

  def nested_tab_params
    enrollment_params
  end

  def nested_tab_path
    client_path(client, tab: "care")
  end

  def authorize_nested_owner_update!
    authorize_client_update!
  end
end
