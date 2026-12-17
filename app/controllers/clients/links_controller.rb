class Clients::LinksController < Clients::BaseController
  before_action :authorize_client_update!

  expose :link, model: Client::Link, scope: -> { client.links }

  strong_params :link, permit: [:title, :url]

  # @route POST /clients/:client_slug/links (client_links)
  def create
    link.assign_attributes(link_params)
    if link.save
      redirect_to_client_tab("overview")
    else
      redirect_to_client_tab("overview", inertia: { errors: link.errors })
    end
  end

  # @route PATCH /clients/:client_slug/links/:id (client_link)
  # @route PUT /clients/:client_slug/links/:id (client_link)
  def update
    if link.update(link_params)
      redirect_to_client_tab("overview")
    else
      redirect_to_client_tab("overview", inertia: { errors: link.errors })
    end
  end

  # @route DELETE /clients/:client_slug/links/:id (client_link)
  def destroy
    link.destroy!
    redirect_to_client_tab("overview")
  end
end
