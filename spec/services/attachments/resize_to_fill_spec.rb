require "rails_helper"

RSpec.describe Attachments::ResizeToFill do
  it "returns an attachable hash for a png upload" do
    upload = fixture_file_upload(
      Rails.root.join("spec/fixtures/files/sample.png"),
      "image/png",
    )

    result = described_class.call(upload, width: 64, height: 64)

    expect(result[:filename]).to be_present
    expect(result[:content_type]).to be_present
    expect(result[:io]).to respond_to(:read)
  end
end
