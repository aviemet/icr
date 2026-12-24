require "rails_helper"
require "rails/generators"
require "fileutils"

require_relative "../../../../../lib/generators/serializer/scaffold/scaffold_generator"

RSpec.describe Serializer::Generators::ScaffoldGenerator do
  it "creates the serializer folder for the resource" do
    dest = File.join(Dir.tmpdir, "icr_serializer_scaffold_#{SecureRandom.hex(4)}")
    FileUtils.mkdir_p(File.join(dest, "app", "serializers"))
    generator = described_class.new(["smoke_model"], { quiet: true }, { destination_root: dest })
    generator.invoke_all

    expect(Dir.children(File.join(dest, "app", "serializers"))).to eq(["SmokeModels"])
  ensure
    FileUtils.rm_rf(dest) if dest && Dir.exist?(dest)
  end
end
