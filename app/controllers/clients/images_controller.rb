class Clients::ImagesController < Clients::BaseController
  include ImageActions

  # @route POST /clients/:client_slug/images (client_images)
  def create
    super
  end

  # @route DELETE /clients/:client_slug/images/:id (client_image)
  def destroy
    super
  end

  private

  def image_owner
    client
  end

  def authorize_image_owner_update!
    authorize_client_update!
  end

  def redirect_to_image_tab
    redirect_to_client_tab("documents")
  end
end
