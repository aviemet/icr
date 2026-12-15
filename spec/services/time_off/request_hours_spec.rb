# frozen_string_literal: true

require "rails_helper"

RSpec.describe TimeOff::RequestHours do
  it "multiplies hours_per_day by inclusive calendar days" do
    result = described_class.call(
      starts_at: Time.zone.local(2024, 3, 11, 9, 0, 0),
      ends_at: Time.zone.local(2024, 3, 24, 17, 0, 0),
      hours_per_day: 8,
    )

    expect(result.day_count).to eq(14)
    expect(result.hours).to eq(112)
    expect(result.hours_per_day).to eq(8)
  end

  it "counts a same-day window as one day" do
    result = described_class.call(
      starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0),
      ends_at: Time.zone.local(2024, 3, 15, 13, 0, 0),
      hours_per_day: 4,
    )

    expect(result.day_count).to eq(1)
    expect(result.hours).to eq(4)
  end

  it "rejects non-positive hours_per_day" do
    expect {
      described_class.call(
        starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 15, 17, 0, 0),
        hours_per_day: 0,
      )
    }.to raise_error(described_class::Error, /positive/)
  end

  it "rejects inverted ranges" do
    expect {
      described_class.call(
        starts_at: Time.zone.local(2024, 3, 16, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 15, 17, 0, 0),
        hours_per_day: 8,
      )
    }.to raise_error(described_class::Error, /after/)
  end
end
