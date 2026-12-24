require "rails_helper"
require "rails/generators"
require "fileutils"

require_relative "../../../../../lib/generators/tsx/scaffold/scaffold_generator"

RSpec.describe Tsx::Generators::ScaffoldGenerator do
  it "writes a page per view and a component per feature" do
    dest = File.join(Dir.tmpdir, "icr_tsx_scaffold_#{SecureRandom.hex(4)}")

    FileUtils.mkdir_p(File.join(dest, "app", "frontend", "pages"))
    FileUtils.mkdir_p(File.join(dest, "app", "frontend", "features"))

    generator = described_class.new(["smoke_model"], { quiet: true }, { destination_root: dest })

    generator.invoke_all

    written = Dir.glob("**/*.tsx", base: File.join(dest, "app", "frontend"))
    expect(written).to match_array(
      %w[Index Edit Show New].map { |view| "pages/SmokeModels/#{view}/index.tsx" } +
      %w[Form Table].map { |component| "features/SmokeModels/#{component}/index.tsx" },
    )
  ensure
    FileUtils.rm_rf(dest) if dest && Dir.exist?(dest)
  end
end
