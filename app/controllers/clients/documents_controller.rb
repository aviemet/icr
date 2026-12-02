class Clients::DocumentsController < Clients::BaseController
  include DocumentActions

  # @route POST /clients/:client_slug/documents (client_documents)
  # @route DELETE /clients/:client_slug/documents/:id (client_document)
  # @route POST /clients/:client_slug/documents/:id/versions (versions_client_document)

  private

  def documentable
    client
  end

  def redirect_after_document_change(**)
    redirect_to_client_tab("documents", **)
  end
end
