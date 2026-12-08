# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::IhssProportionalAllocator do
  it "returns zeros when remaining authorization is empty" do
    result = described_class.call(
      remaining_authorized: 0,
      worked_by_employee: {
        "e1" => { overnight: 0, day: 8 },
        "e2" => { overnight: 0, day: 8 },
      },
    )

    expect(result).to eq("e1" => 0.0, "e2" => 0.0)
  end

  it "splits remaining authorization by total worked share" do
    result = described_class.call(
      remaining_authorized: 10,
      worked_by_employee: {
        "e1" => { overnight: 0, day: 30 },
        "e2" => { overnight: 0, day: 10 },
      },
      bucket_mode: "total",
    )

    expect(result["e1"]).to eq(7.5)
    expect(result["e2"]).to eq(2.5)
  end

  it "caps each attendant at hours worked" do
    result = described_class.call(
      remaining_authorized: 40,
      worked_by_employee: {
        "e1" => { overnight: 0, day: 8 },
        "e2" => { overnight: 0, day: 4 },
      },
      bucket_mode: "total",
    )

    expect(result["e1"]).to eq(8.0)
    expect(result["e2"]).to eq(4.0)
  end

  it "allocates overnight first then remaining day hours by day share" do
    result = described_class.call(
      remaining_authorized: 20,
      worked_by_employee: {
        "e1" => { overnight: 10, day: 10 },
        "e2" => { overnight: 0, day: 10 },
      },
      bucket_mode: "overnight_day",
    )

    expect(result["e1"]).to eq(15.0)
    expect(result["e2"]).to eq(5.0)
  end

  it "uses the whole remaining pool for overnight when overnight worked meets it" do
    result = described_class.call(
      remaining_authorized: 8,
      worked_by_employee: {
        "e1" => { overnight: 6, day: 10 },
        "e2" => { overnight: 6, day: 10 },
      },
      bucket_mode: "overnight_day",
    )

    expect(result["e1"]).to eq(4.0)
    expect(result["e2"]).to eq(4.0)
  end
end
