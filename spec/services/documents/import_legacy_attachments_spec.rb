require "rails_helper"

RSpec.describe Documents::ImportLegacyAttachments do
  it "copies a legacy Disk attachment onto an encrypted document version" do
    client = create(:client)
    pdf = Rails.root.join("spec/fixtures/files/sample.pdf").binread
    blob = ActiveStorage::Blob.create_and_upload!(
      io: StringIO.new(pdf),
      filename: "legacy.pdf",
      content_type: "application/pdf",
    )
    ActiveStorage::Attachment.create!(name: "documents", record: client, blob: blob)

    described_class.call

    expect(ActiveStorage::Attachment.where(name: "documents", record: client)).to be_empty
    document = client.documents.find_by!(title: "legacy.pdf")
    version = document.current_version
    expect(version.file.download).to eq(pdf)
    expect(version.file.blob.download).not_to eq(pdf)
    expect(document.category.name).to eq("Other")
  end
end
