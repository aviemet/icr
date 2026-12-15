require "rails_helper"

RSpec.describe Formatters do
  it "formats SIR dates and clocks with the existing export strings" do
    time = Time.zone.local(2026, 12, 9, 15, 15)

    expect(described_class.sir_date(Date.new(2026, 12, 9))).to eq("12/09/2026")
    expect(described_class.sir_time(time)).to eq("03:15 PM")
    expect(described_class.clock(time)).to eq("3:15 PM")
    expect(described_class.day(time)).to eq("Dec 9, 2026")
    expect(described_class.hours(8)).to eq("8.00")
  end

  it "formats one-line and two-line addresses" do
    address = Contact::Address.new(
      address: "10 Main St",
      address_2: "Suite 2",
      city: "Oakland",
      region: "CA",
      postal: "94612",
    )

    expect(described_class.address_one_line(address)).to eq("10 Main St, Suite 2, Oakland, CA, 94612")
    expect(described_class.address_two_line(address)).to eq("10 Main St, Suite 2\nOakland, CA, 94612")
  end
end
