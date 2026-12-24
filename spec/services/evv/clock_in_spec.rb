require "rails_helper"

RSpec.describe Evv::ClockIn do
  it "creates an open clock entry with geofence result for the assigned employee" do
    employee = create(:employee)
    client = create(:client)
    address = create(:address, contact: client.person.contact, latitude: 37.8044, longitude: -122.2712)
    client.person.contact.update!(primary_address: address)
    event = create(:calendar_event, clients: [client])
    shift = create(:shift, employee: employee, calendar_event: event)

    result = described_class.call(
      shift: shift,
      employee: employee,
      latitude: 37.8045,
      longitude: -122.2712,
      accuracy_m: 12.5,
    )

    expect(result.success?).to be(true)
    expect(result.clock_entry.status).to eq("clocked_in")
    expect(result.clock_entry.clock_in_geofence_status).to eq("in_range")
    expect(result.clock_entry.clock_in_accuracy_m).to eq(BigDecimal("12.5"))
  end

  it "rejects clock-in when shift belongs to a different employee" do
    employee = create(:employee)
    other_employee = create(:employee)
    shift = create(:shift, employee: other_employee)

    result = described_class.call(shift: shift, employee: employee)

    expect(result.success?).to be(false)
    expect(result.error).to include("not assigned")
  end

  it "rejects clock-in when the employee already has an active open shift" do
    employee = create(:employee)
    first_shift = create(:shift, employee: employee,
      calendar_event: create(:calendar_event, starts_at: 4.hours.ago, ends_at: 2.hours.ago),)
    second_shift = create(:shift, employee: employee,
      calendar_event: create(:calendar_event, starts_at: 1.hour.ago, ends_at: 1.hour.from_now),)

    first = described_class.call(shift: first_shift, employee: employee)
    expect(first.success?).to be(true)

    second = described_class.call(shift: second_shift, employee: employee)
    expect(second.success?).to be(false)
    expect(second.error).to include("active clocked-in shift")
  end
end
