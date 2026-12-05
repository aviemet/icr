# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Resources::MileageLog do
  it "includes occurrences with override mileage when the master shift mileage is blank" do
    admin = create(:user, :admin)
    employee = create(:employee, :employed)
    client = create(:client)
    starts_at = Time.zone.local(2024, 3, 12, 9, 0, 0)
    event = create(:calendar_event, starts_at: starts_at, ends_at: starts_at + 8.hours)
    event.event_participants.create!(participant: client)
    shift = create(:shift, employee: employee, calendar_event: event, mileage: nil)

    ShiftOccurrenceOverride.set_mileage!(
      shift: shift,
      occurrence_starts_at: starts_at,
      mileage: 18.25,
    )

    rows = described_class.records(admin, {
      "date_range" => Date.new(2024, 3, 1)..Date.new(2024, 3, 31),
    })

    expect(rows.map(&:shift_id)).to include(shift.id)
    expect(rows.find { |row| row.shift_id == shift.id }.mileage.to_f).to eq(18.25)
  end
end
