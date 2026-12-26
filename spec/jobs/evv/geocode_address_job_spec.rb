require "rails_helper"

RSpec.describe Evv::GeocodeAddressJob do
  before do
    Flipper.enable(:evv_clock)
    allow(described_class).to receive(:endpoint).and_return("https://geocoder.example.test/search")
  end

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

  it "sends only client addresses, and only with the feature on and a geocoder configured" do
    client_address = create(:address, contact: create(:client).person.contact)
    employee_address = create(:address, contact: create(:employee).person.contact)

    expect(described_class.applies_to?(client_address)).to be(true)
    expect(described_class.applies_to?(employee_address)).to be(false)

    allow(described_class).to receive(:endpoint).and_return(nil)
    expect(described_class.applies_to?(client_address)).to be(false)

    allow(described_class).to receive(:endpoint).and_return("https://geocoder.example.test/search")
    Flipper.disable(:evv_clock)
    expect(described_class.applies_to?(client_address)).to be(false)
  end

  it "drops coordinates that belong to the previous street address" do
    address = create(:address, contact: create(:client).person.contact, latitude: 37.8, longitude: -122.2)

    address.update!(notes: "Side door")
    expect(address.reload).to be_coordinates

    address.update!(address: "500 New Street")
    expect(address.reload).not_to be_coordinates
  end

  it "keeps the address out of the log when a lookup fails" do
    address = create(:address, contact: create(:client).person.contact, address: "1 Private Lane")
    allow(Net::HTTP).to receive(:start).and_raise(SocketError, "1 Private Lane")
    allow(Rails.logger).to receive(:warn)

    described_class.new.perform(address.id)

    expect(Rails.logger).to have_received(:warn).with(satisfy { |line| line.include?(address.id) && line.exclude?("Private") })
  end
end
