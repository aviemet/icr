require "rails_helper"

RSpec.describe Attachments::ResizeToFill do
  let(:sample) { Rails.root.join("spec/fixtures/files/sample.png") }
  let(:upload) { fixture_file_upload(sample, "image/png") }

  # Width and height sit at bytes 16-23 of a PNG.
  def png_dimensions(data)
    data.byteslice(16, 8).unpack("N2")
  end

  it "crops a png upload to exactly the requested size" do
    skip "ImageMagick is not installed" unless %w[magick convert].any? { |tool| MiniMagick::Utilities.which(tool) }

    result = described_class.call(upload, width: 64, height: 48)

    expect(result).to include(filename: "sample.png", content_type: "image/png")
    expect(png_dimensions(result[:io].read)).to eq([64, 48])
  end

  it "keeps the original upload when the image cannot be processed" do
    allow(MiniMagick::Image).to receive(:read).and_raise(MiniMagick::Error)

    result = described_class.call(upload, width: 64, height: 48)

    expect(result).to include(filename: "sample.png", content_type: "image/png")
    expect(result[:io].read).to eq(sample.binread)
  end
end
