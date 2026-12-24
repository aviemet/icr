require "rails_helper"

RSpec.describe Evv::ClockOut do
  def build_clocked_in_shift(starts_at:, ends_at:, in_range: true)
    employee = create(:employee)
    client = create(:client)
    address = create(:address, contact: client.person.contact, latitude: 37.8044, longitude: -122.2712)
    client.person.contact.update!(primary_address: address)
    event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at, clients: [client])
    shift = create(:shift, employee: employee, calendar_event: event)

    clock_in_lat = in_range ? 37.8045 : 37.8500
    clock_in = Evv::ClockIn.call(
      shift: shift,
      employee: employee,
      latitude: clock_in_lat,
      longitude: -122.2712,
      timestamp: starts_at,
    )
    [employee, shift, clock_in.clock_entry]
  end

  it "marks entry verified when in-range and within variance threshold" do
    starts_at = Time.zone.parse("2026-12-20 09:00:00")
    ends_at = Time.zone.parse("2026-12-20 13:00:00")
    employee, _shift, entry = build_clocked_in_shift(starts_at: starts_at, ends_at: ends_at, in_range: true)

    result = described_class.call(
      clock_entry: entry,
      employee: employee,
      latitude: 37.8045,
      longitude: -122.2712,
      timestamp: ends_at + 3.minutes,
    )

    expect(result.success?).to be(true)
    expect(result.clock_entry.status).to eq("verified")
    expect(result.clock_entry.verified_at).to be_present
    expect(result.clock_entry.variance_minutes).to eq(3)
  end

  it "flags entry as needs_review when variance exceeds threshold" do
    starts_at = Time.zone.parse("2026-12-20 09:00:00")
    ends_at = Time.zone.parse("2026-12-20 13:00:00")
    employee, _shift, entry = build_clocked_in_shift(starts_at: starts_at, ends_at: ends_at, in_range: true)

    result = described_class.call(
      clock_entry: entry,
      employee: employee,
      latitude: 37.8045,
      longitude: -122.2712,
      timestamp: ends_at + 30.minutes,
    )

    expect(result.success?).to be(true)
    expect(result.clock_entry.status).to eq("needs_review")
    expect(result.clock_entry.verified_at).to be_nil
    expect(result.clock_entry.variance_minutes).to eq(30)
  end

  it "flags entry as needs_review when geofence was out of range" do
    starts_at = Time.zone.parse("2026-12-20 09:00:00")
    ends_at = Time.zone.parse("2026-12-20 13:00:00")
    employee, _shift, entry = build_clocked_in_shift(starts_at: starts_at, ends_at: ends_at, in_range: false)

    result = described_class.call(
      clock_entry: entry,
      employee: employee,
      latitude: 37.8045,
      longitude: -122.2712,
      timestamp: ends_at,
    )

    expect(result.success?).to be(true)
    expect(result.clock_entry.status).to eq("needs_review")
  end
end
