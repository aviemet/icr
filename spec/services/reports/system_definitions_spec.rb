# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::SystemDefinitions do
  it "creates a missing system definition from code" do
    ReportDefinition.where(slug: "client-face-sheet").delete_all

    definition = described_class.ensure!("client-face-sheet")

    expect(definition).to be_persisted
    expect(definition.slug).to eq("client-face-sheet")
    expect(definition.mode).to eq("custom")
    expect(definition.resource_key).to eq("client_face_sheet")
    expect(definition.system).to be(true)
  end

  it "persists every system definition with a description and a category" do
    described_class.ensure_all!

    definitions = ReportDefinition.where(slug: described_class::DEFINITIONS.keys)
    expect(definitions.count).to eq(described_class::DEFINITIONS.size)
    expect(definitions).to all(have_attributes(description: be_present, category: be_present))
  end

  it "registers every catalog resource as a system definition" do
    resource_keys = described_class::DEFINITIONS.values.pluck(:resource_key)

    expect(resource_keys).to include(*Reports::Catalog.resource_keys)
  end

  it "raises for an unknown system slug" do
    expect {
      described_class.ensure!("not-a-system-report")
    }.to raise_error(ArgumentError, /Unknown system report definition/)
  end
end
