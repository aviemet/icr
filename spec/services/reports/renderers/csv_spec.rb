require "rails_helper"

RSpec.describe Reports::Renderers::Csv do
  it "writes headers then rows and quotes embedded commas, quotes and newlines" do
    result = described_class.call(
      headers: ["Name", "Note"],
      rows: [["Lee, Pat", "said \"hi\""], ["Kim", "line1\nline2"]],
    )

    expect(CSV.parse(result[:content])).to eq([
      ["Name", "Note"],
      ["Lee, Pat", "said \"hi\""],
      ["Kim", "line1\nline2"],
    ])
    expect(result).to include(extension: "csv", content_type: "text/csv; charset=utf-8")
  end

  it "emits only the header row when there are no rows" do
    expect(described_class.call(headers: ["A", "B"], rows: [])[:content]).to eq("A,B\n")
  end
end
