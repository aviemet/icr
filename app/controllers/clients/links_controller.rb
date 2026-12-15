class Clients::LinksController < Clients::BaseController
  include NestedTabCrud

  expose :link, model: Client::Link, scope: -> { client.links }

  strong_params :link, permit: [:title, :url]

  # @route POST /clients/:client_slug/links (client_links)
  def create
    nested_tab_create
  end

  # @route PATCH /clients/:client_slug/links/:id (client_link)
  # @route PUT /clients/:client_slug/links/:id (client_link)
  def update
    nested_tab_update
  end

  # @route DELETE /clients/:client_slug/links/:id (client_link)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    link
  end

  def nested_tab_params
    link_params
  end

  def nested_tab_path
    client_path(client, tab: "overview")
  end

  def nested_tab_persist_errors?
    true
  end

  def authorize_nested_owner_update!
    authorize_client_update!
  end
end
