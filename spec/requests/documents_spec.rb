require "rails_helper"
require_relative "../support/devise"

RSpec.describe "document security" do
  describe "as admin" do
    login_admin

    it "uploads a categorized version, streams it, and logs the download" do
      client = create(:client, uci_number: "UCI-DOC-LOCKSTEP")
      category = Category.find_or_create_by!(name: "Medical", categorizable_type: "Document") do |record|
        record.system = true
      end
      pdf = Rails.root.join("spec/fixtures/files/sample.pdf").binread
      file = fixture_file_upload(Rails.root.join("spec/fixtures/files/sample.pdf"), "application/pdf")

      expect {
        post client_documents_url(client), params: { document: { file: file, category_id: category.id } }
      }.to change { client.documents.count }.by(1)

      document = client.documents.order(:created_at).last
      expect(document.category).to eq(category)
      expect(response).to redirect_to(client_url(client, tab: "documents"))

      stored = document.current_version.file.blob.download
      expect(stored).not_to eq(pdf)

      expect {
        get client_url(client)
      }.to change { SensitiveAccessEvent.where(action: "client_show", record_id: client.id).count }.by(1)

      rows = inertia.props[:client][:documents]
      expect(rows.pluck(:id)).to eq(client.documents.order(:created_at).pluck(:id))
      expect(rows.first[:download_url]).to eq(document_download_path(document))
      expect(rows.to_json).not_to include("rails/active_storage")
      expect(rows.to_json).not_to include("UCI-DOC-LOCKSTEP")

      expect {
        get document_download_path(document)
      }.to change { SensitiveAccessEvent.where(action: "document_download", record_id: document.id).count }.by(1)

      expect(response).to have_http_status(:ok)
      expect(response.body.b).to eq(pdf.b)
      event = SensitiveAccessEvent.where(action: "document_download").order(:created_at).last
      expect(event.metadata.to_json).not_to include("UCI-DOC-LOCKSTEP")
      expect(event.metadata["document_version_id"]).to eq(document.current_version.id)
    end

    it "appends a version" do
      client = create(:client)
      document = create(:document, documentable: client)
      file = fixture_file_upload(Rails.root.join("spec/fixtures/files/sample.pdf"), "application/pdf")

      post versions_client_document_url(client, document), params: { document: { file: file } }

      expect(document.document_versions.order(:version_number).pluck(:version_number)).to eq([1, 2])
      expect(response).to redirect_to(client_url(client, tab: "documents"))
    end

    it "rejects a file whose bytes do not match the declared PDF type" do
      client = create(:client)
      spoofed = Tempfile.new(["notes", ".pdf"])
      spoofed.write("this is not a pdf")
      spoofed.rewind
      file = fixture_file_upload(spoofed.path, "application/pdf")

      expect {
        post client_documents_url(client), params: { document: { file: file } }
      }.not_to change(Document, :count)

      expect(response).to redirect_to(client_url(client, tab: "documents"))
    end

    it "attaches an identification scan through the employee credentials path" do
      employee = create(:employee)
      identification = create(:identification, identificationable: employee)
      file = fixture_file_upload(Rails.root.join("spec/fixtures/files/sample.pdf"), "application/pdf")

      expect {
        post employee_identification_documents_url(employee, identification), params: { document: { file: file } }
      }.to change { identification.documents.count }.by(1)

      document = identification.documents.order(:created_at).last
      expect(response).to redirect_to(employee_url(employee, tab: "credentials"))
      get document_download_path(document)
      expect(response).to have_http_status(:ok)
      expect(response.body.b).to start_with("%PDF".b)
    end

    it "downloads a stored document version" do
      client = create(:client)
      document = create(:document, documentable: client)
      version = document.current_version

      get document_version_download_path(document, version)

      expect(response).to have_http_status(:ok)
      expect(response.body.b).to start_with("%PDF".b)
    end

    it "destroys an identification scan" do
      employee = create(:employee)
      identification = create(:identification, identificationable: employee)
      document = create(:document, documentable: identification)

      expect {
        delete employee_identification_document_url(employee, identification, document)
      }.to change { identification.documents.count }.by(-1)

      expect(response).to redirect_to(employee_url(employee, tab: "credentials"))
    end

    it "appends a version to an identification scan" do
      employee = create(:employee)
      identification = create(:identification, identificationable: employee)
      document = create(:document, documentable: identification)
      file = fixture_file_upload(Rails.root.join("spec/fixtures/files/sample.pdf"), "application/pdf")

      post versions_employee_identification_document_url(employee, identification, document), params: {
        document: { file: file },
      }

      expect(document.document_versions.order(:version_number).pluck(:version_number)).to eq([1, 2])
      expect(response).to redirect_to(employee_url(employee, tab: "credentials"))
    end

    it "finds a client by exact UCI and ignores a partial UCI" do
      @admin.update!(user_preferences: { "clients_caseload_only" => false })
      client = create(:client, uci_number: "UCI-EXACT-77")
      create(:client, uci_number: "OTHER-UCI")

      get clients_url, params: { adv: "true", uci_number: "UCI-EXACT-77" }
      expect(inertia.props[:clients].pluck(:id)).to eq([client.id])

      get clients_url, params: { adv: "true", uci_number: "UCI-EXA" }
      expect(inertia.props[:clients].pluck(:id)).not_to include(client.id)
    end
  end

  describe "as a user without client access" do
    login_user(:employee)

    it "does not download the file or write an access event" do
      document = create(:document)

      expect {
        get document_download_path(document)
      }.not_to change(SensitiveAccessEvent, :count)

      expect(response).to have_http_status(:redirect)
      expect(response.body).not_to include("%PDF")
    end
  end
end
