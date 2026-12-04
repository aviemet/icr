# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Filters do
  let(:schema) do
    {
      "dates" => { label: "Dates", type: :date_range, default: :previous_month },
      "status" => { label: "Status", type: :select, options: [["open", "Open"], ["closed", "Closed"]] },
      "within_days" => { label: "Within", type: :integer, default: 30, min: 1 },
    }
  end

  it "resolves relative date presets against today" do
    travel_to Date.new(2026, 3, 15) do
      values = described_class.cast(schema, {})

      expect(values["dates"]).to eq(Date.new(2026, 2, 1)..Date.new(2026, 2, 28))
      expect(values["status"]).to be_nil
      expect(values["within_days"]).to eq(30)
    end
  end

  it "round-trips explicit dates through dump and cast" do
    values = described_class.cast(schema, { "dates" => { "start" => "2026-01-05", "end" => "2026-01-20" } })
    dumped = described_class.dump(schema, values)

    expect(dumped["dates"]).to eq({ "start" => "2026-01-05", "end" => "2026-01-20" })
    expect(described_class.cast(schema, dumped)["dates"]).to eq(values["dates"])
  end

  it "collects every invalid filter into one error keyed by filter" do
    expect {
      described_class.cast(schema, {
        "dates" => { "start" => "2026-02-10", "end" => "2026-02-01" },
        "status" => "archived",
        "within_days" => "0",
      })
    }.to raise_error(described_class::Invalid) { |error|
      expect(error.errors).to match("dates" => anything, "status" => anything, "within_days" => anything)
    }
  end

  it "defaults a pay period filter to the most recent finalized period" do
    pay_period_schema = { "pay_period" => { label: "Pay period", type: :pay_period } }
    older = create(:pay_period, starts_at: 40.days.ago, ends_at: 26.days.ago, finalized_at: 20.days.ago)
    create(:pay_period, starts_at: 25.days.ago, ends_at: 11.days.ago)

    expect(described_class.cast(pay_period_schema, {})["pay_period"]).to eq(older)
    expect {
      described_class.cast(pay_period_schema, { "pay_period" => "1999-01-01" })
    }.to raise_error(described_class::Invalid)
  end

  it "requires a client when the filter is marked required" do
    required_schema = { "client_id" => { label: "Client", type: :client, required: true } }

    expect { described_class.cast(required_schema, {}) }.to raise_error(described_class::Invalid)
  end
end
