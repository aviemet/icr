require "rails_helper"

RSpec.describe Evv::ClockIn do
  it "creates an open clock entry with geofence result for the assigned employee" do
    employee = create(:employee)
    client = create(:client)
    address = create(:address, contact: client.person.contact, latitude: 37.8044, longitude: -122.2712)
    client.person.contact.update!(primary_address: address)
    event = create(:calendar_event, clients: [client], starts_at: Time.current, ends_at: 2.hours.from_now)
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

    first = described_class.call(shift: first_shift, employee: employee, timestamp: 3.hours.ago)
    expect(first.success?).to be(true)

    second = described_class.call(shift: second_shift, employee: employee)
    expect(second.success?).to be(false)
    expect(second.error).to include("active clocked-in shift")
  end

  describe "punch time" do
    include_context "with frozen time"

    def shift_at(starts_at, ends_at)
      employee = create(:employee)
      create(:shift, employee: employee, calendar_event: create(:calendar_event, starts_at: starts_at, ends_at: ends_at))
    end

    def clock_in(shift, timestamp: nil)
      described_class.call(shift: shift, employee: shift.employee, timestamp: timestamp)
    end

    it "opens the configured number of minutes before the shift" do
      allow(Setting).to receive(:evv_early_clock_in_minutes).and_return(15)

      expect(clock_in(shift_at(16.minutes.from_now, 3.hours.from_now)).success?).to be(false)
      expect(clock_in(shift_at(15.minutes.from_now, 3.hours.from_now)).success?).to be(true)
    end

    it "closes when the shift ends, judged by the claimed time" do
      ended = shift_at(4.hours.ago, 1.hour.ago)

      expect(clock_in(ended).error).to eq(I18n.t("evv.errors.shift_ended"))
      expect(clock_in(ended, timestamp: 4.hours.ago.iso8601).success?).to be(true)
    end

    it "refuses future and unreadable times" do
      shift = shift_at(1.hour.ago, 3.hours.from_now)

      expect(clock_in(shift, timestamp: 1.hour.from_now.iso8601).error).to eq(I18n.t("evv.errors.future_time"))
      expect(clock_in(shift, timestamp: "not a time").error).to eq(I18n.t("evv.errors.invalid_time"))
      expect(shift.reload.clock_entry).to be_nil
    end

    it "answers a raced second punch with the active-clock error" do
      employee = create(:employee)
      first, second = [2.hours.ago, Time.current].map do |start|
        create(:shift, employee: employee, calendar_event: create(:calendar_event, starts_at: start, ends_at: start + 1.hour))
      end
      ClockEntry.create!(shift: first, employee: employee, clocked_in_at: 2.hours.ago)
      service = described_class.new(
        shift: second, employee: employee, latitude: nil, longitude: nil, accuracy_m: nil, timestamp: nil, source: nil, note: nil,
      )
      allow(service).to receive(:active_clock_for_employee?).and_return(false)

      expect(service.call.error).to eq(I18n.t("evv.errors.already_active"))
    end
  end
end
