require "rails_helper"

RSpec.describe Evv::GeofenceCheck do
  let(:employee) { create(:employee) }
  let(:client) { create(:client) }
  let(:calendar_event) { create(:calendar_event, clients: [client]) }
  let(:shift) { create(:shift, employee: employee, calendar_event: calendar_event) }

  def attach_address(latitude:, longitude:)
    contact = client.person.contact || create(:contact, contactable: client.person)
    address = create(:address, contact: contact, latitude: latitude, longitude: longitude)
    contact.update!(primary_address: address)
    address
  end

  it "returns in_range when coordinates are within the geofence radius" do
    attach_address(latitude: 37.8044, longitude: -122.2712)

    result = described_class.call(
      shift: shift,
      latitude: 37.8046,
      longitude: -122.2712,
      radius_meters: 200,
    )

    expect(result.status).to eq("in_range")
    expect(result.distance_m).to be < 50
  end

  it "returns out_of_range when coordinates exceed the geofence radius" do
    attach_address(latitude: 37.8044, longitude: -122.2712)

    result = described_class.call(
      shift: shift,
      latitude: 37.8144,
      longitude: -122.2712,
      radius_meters: 200,
    )

    expect(result.status).to eq("out_of_range")
    expect(result.distance_m).to be > 1000
  end

  it "returns unavailable when GPS coordinates are blank" do
    attach_address(latitude: 37.8044, longitude: -122.2712)

    result = described_class.call(shift: shift, latitude: nil, longitude: nil, radius_meters: 200)

    expect(result.status).to eq("unavailable")
    expect(result.distance_m).to be_nil
  end

  it "says when the client address has no coordinates" do
    result = described_class.call(shift: shift, latitude: 37.8044, longitude: -122.2712, radius_meters: 200)

    expect(result.status).to eq("no_address")
    expect(result.distance_m).to be_nil
  end

  it "makes no in-range claim from a fix less precise than the geofence" do
    attach_address(latitude: 37.8044, longitude: -122.2712)
    fix = { shift: shift, latitude: 37.8046, longitude: -122.2712, radius_meters: 200 }

    expect(described_class.call(**fix, accuracy_m: 200).status).to eq("in_range")
    expect(described_class.call(**fix, accuracy_m: 1500).status).to eq("low_accuracy")
  end
end
