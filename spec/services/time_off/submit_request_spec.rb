# frozen_string_literal: true

require "rails_helper"

RSpec.describe TimeOff::SubmitRequest do
  include_context "with leave service types"
  include_context "with frozen time"

  it "creates a pending request for self with computed total hours" do
    employee = create(:employee, :employed)
    starts_at = 1.week.from_now.change(hour: 9)
    ends_at = starts_at + 2.days + 8.hours

    request = described_class.call(
      employee: employee,
      kind: :pto,
      starts_at: starts_at,
      ends_at: ends_at,
      hours_per_day: 8,
      actor_employee: employee,
    )

    expect(request).to be_pending
    expect(request.hours_per_day).to eq(8)
    expect(request.hours).to eq(24)
    expect(request.ends_at).to eq(ends_at)
  end

  it "records approved leave when filing for another employee" do
    manager = create(:employee, :employed)
    report = create(:employee, :employed)
    user = create(:user, person: manager.person)
    starts_at = 1.week.from_now.change(hour: 9)
    ends_at = starts_at + 4.hours

    request = described_class.call(
      employee: report,
      kind: :sick,
      starts_at: starts_at,
      ends_at: ends_at,
      hours_per_day: 4,
      recorded_by: user,
      actor_employee: manager,
    )

    expect(request).to be_approved
    expect(request.shift.service_type.slug).to eq("sick")
    expect(request.shift.calendar_event.starts_at).to eq(starts_at)
    expect(request.shift.calendar_event.ends_at).to eq(ends_at)
    expect(request.review_note).to include(manager.name)
  end

  it "raises when hours_per_day are not positive" do
    employee = create(:employee, :employed)

    expect {
      described_class.call(
        employee: employee,
        kind: :pto,
        starts_at: 1.week.from_now.change(hour: 9),
        ends_at: 1.week.from_now.change(hour: 17),
        hours_per_day: 0,
        actor_employee: employee,
      )
    }.to raise_error(TimeOff::SubmitRequest::Error, /positive/)
  end

  it "refuses to record leave over conflicting shifts" do
    manager = create(:employee, :employed)
    report = create(:employee, :employed)
    client = create(:client)
    starts_at = 1.week.from_now.change(hour: 9)
    create_shift_event(
      employee: report,
      client: client,
      starts_at: starts_at,
      ends_at: starts_at + 8.hours,
    )

    expect {
      described_class.call(
        employee: report,
        kind: :pto,
        starts_at: starts_at,
        ends_at: starts_at + 8.hours,
        hours_per_day: 8,
        recorded_by: create(:user, person: manager.person),
        actor_employee: manager,
      )
    }.to raise_error(TimeOff::SubmitRequest::Error, /Resolve those shifts/)
  end
end
