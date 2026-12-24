require "rails_helper"

RSpec.describe Evv::GeocodeAddressJob do
  it "updates address latitude, longitude, and geocoded_at when geocoding succeeds" do
    contact = create(:client).person.contact
    address = create(:address, contact: contact, address: "1 Frank H Ogawa Plaza", city: "Oakland", region: "CA",
      postal: "94612",)
    job = described_class.new
    allow(job).to receive(:fetch_coordinates).and_return(
      latitude: BigDecimal("37.8051"),
      longitude: BigDecimal("-122.2725"),
    )

    job.perform(address.id)
    address.reload

    expect(address.latitude).to eq(BigDecimal("37.8051"))
    expect(address.longitude).to eq(BigDecimal("-122.2725"))
    expect(address.geocoded_at).to be_present
  end

  it "leaves coordinates nil when geocoding returns nothing" do
    contact = create(:client).person.contact
    address = create(:address, contact: contact)
    job = described_class.new
    allow(job).to receive(:fetch_coordinates).and_return(nil)

    job.perform(address.id)
    address.reload

    expect(address.latitude).to be_nil
    expect(address.geocoded_at).to be_nil
  end
end
