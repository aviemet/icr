# frozen_string_literal: true

require "rails_helper"

RSpec.describe TimeOff::ConflictShifts do
  include_context "with leave service types"

  it "returns overlapping work shifts and skips leave shifts" do
    employee = create(:employee, :employed)
    client = create(:client)
    starts_at = Time.zone.local(2026, 11, 20, 9, 0, 0)
    create_shift_event(
      employee: employee,
      client: client,
      starts_at: starts_at,
      ends_at: starts_at + 8.hours,
    )
    TimeOff::CreateLeaveShift.call(
      employee: employee,
      service_type_slug: "vacation",
      starts_at: starts_at + 1.day,
      ends_at: starts_at + 1.day + 8.hours,
      name: "PTO leave",
    )
    request = create(
      :time_off_request,
      employee: employee,
      starts_at: starts_at,
      ends_at: starts_at + 2.days,
      hours_per_day: 8,
      hours: 24,
    )

    conflicts = described_class.call(request)

    expect(conflicts.size).to eq(1)
    expect(conflicts.first.client_names).to include(client.name)
    expect(conflicts.first.eligible_employees.map(&:id)).not_to include(employee.id)
  end

  it "returns no conflicts when the window is clear" do
    employee = create(:employee, :employed)
    starts_at = Time.zone.local(2026, 11, 20, 9, 0, 0)
    request = create(
      :time_off_request,
      employee: employee,
      starts_at: starts_at,
      ends_at: starts_at + 8.hours,
      hours: 8,
    )

    expect(described_class.call(request)).to eq([])
  end
end
