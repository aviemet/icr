require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/clients/:client_slug/support_contacts/:support_contact_id/documents" do
  def sample_pdf
    fixture_file_upload(Rails.root.join("spec/fixtures/files/sample.pdf"), "application/pdf")
  end

  describe "as an admin" do
    login_user(:admin)

    it "attaches a document to the support contact and returns to its page" do
      client = create(:client)
      support_contact = create(:client_support_contact, client: client)

      expect {
        post client_support_contact_documents_url(client, support_contact), params: { document: { file: sample_pdf } }
      }.to change { support_contact.reload.documents.count }.by(1)

      expect(response).to redirect_to(client_support_contact_url(client, support_contact))
    end

    it "destroys a support contact document" do
      client = create(:client)
      support_contact = create(:client_support_contact, client: client)
      document = create(:document, documentable: support_contact)

      expect {
        delete client_support_contact_document_url(client, support_contact, document)
      }.to change { support_contact.reload.documents.count }.by(-1)

      expect(response).to redirect_to(client_support_contact_url(client, support_contact))
    end

    it "404s for another client's support contact" do
      client = create(:client)
      other_support_contact = create(:client_support_contact, client: create(:client))

      expect {
        post client_support_contact_documents_url(client, other_support_contact), params: { document: { file: sample_pdf } }
      }.not_to change(Document, :count)

      expect(response).to have_http_status(:not_found)
    end
  end

  it "refuses uploads from an attendant who cannot update the client" do
    client = create(:client)
    support_contact = create(:client_support_contact, client: client)
    attendant = create(:employee, :employed)
    create(:clients_attendant, client: client, attendant: attendant)
    sign_in create(:user, person: attendant.person)

    expect {
      post client_support_contact_documents_url(client, support_contact), params: { document: { file: sample_pdf } }
    }.not_to change(Document, :count)
  end
end
