class Clients::SupportContactDocumentsController < Clients::BaseController
  include DocumentActions

  # @route POST /clients/:client_slug/support_contacts/:support_contact_id/documents (client_support_contact_documents)
  # @route DELETE /clients/:client_slug/support_contacts/:support_contact_id/documents/:id (client_support_contact_document)
  # @route POST /clients/:client_slug/support_contacts/:support_contact_id/documents/:id/versions (versions_client_support_contact_document)

  private

  def documentable
    @documentable ||= client.support_contacts.find(params.expect(:support_contact_id))
  end

  def redirect_after_document_change(**)
    redirect_to(client_support_contact_path(client, documentable), **)
  end
end
