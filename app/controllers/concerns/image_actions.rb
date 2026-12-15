module ImageActions
  extend ActiveSupport::Concern

  def create
    authorize_image_owner_update!

    image_owner.images.attach(params[:image]) if params[:image].present?

    redirect_to_image_tab
  end

  def destroy
    authorize_image_owner_update!
    image_owner.images.find(params.expect(:id)).purge
    redirect_to_image_tab
  end
end
