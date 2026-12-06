# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::WorkIntervalCollectors::ScheduledShifts do
  around do |example|
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:semi_monthly]
    example.run
  end

  def pay_period_for(starts_on, ends_on)
    PayPeriod.for_period_dates(starts_on, ends_on)
  end

  it "collects a non-recurring shift attached to the period timesheet" do
    pay_period = pay_period_for(Date.new(2026, 11, 16), Date.new(2026, 11, 30))
    employee = create(:employee)
    timesheet = create(:timesheet, pay_period:, employee:)
    event = create(
      :calendar_event,
      starts_at: Time.zone.local(2026, 11, 18, 9, 0, 0),
      ends_at: Time.zone.local(2026, 11, 18, 17, 0, 0),
    )
    shift = create(:shift, employee:, timesheet:, calendar_event: event)

    intervals = described_class.new.intervals_for(pay_period:, employee_ids: [employee.id])

    expect(intervals.length).to eq(1)
    expect(intervals.first.id).to eq(shift.id)
    expect(intervals.first.starts_at).to eq(event.starts_at)
    expect(intervals.first.duration_hours).to eq(8.0)
  end

  it "collects discrete shifts that fall in later pay periods" do
    pay_period = pay_period_for(Date.new(2026, 11, 16), Date.new(2026, 11, 30))
    employee = create(:employee)
    starts = [
      Time.zone.local(2026, 11, 16, 9, 0, 0),
      Time.zone.local(2026, 11, 23, 9, 0, 0),
      Time.zone.local(2026, 11, 30, 9, 0, 0),
    ]
    shifts = starts.map do |starts_at|
      event = create(:calendar_event, starts_at: starts_at, ends_at: starts_at + 8.hours)
      create(:shift, employee:, calendar_event: event)
    end

    intervals = described_class.new.intervals_for(pay_period:, employee_ids: [employee.id])

    expect(intervals.length).to eq(3)
    expect(intervals.map(&:starts_at)).to eq(starts)
    expect(intervals.map(&:employee_id).uniq).to eq([employee.id])
    expect(intervals.map(&:id)).to match_array(shifts.map(&:id))
  end

  it "does not invent intervals for employees outside the requested set" do
    pay_period = pay_period_for(Date.new(2026, 11, 16), Date.new(2026, 11, 30))
    included = create(:employee)
    excluded = create(:employee)
    included_event = create(
      :calendar_event,
      starts_at: Time.zone.local(2026, 11, 16, 9, 0, 0),
      ends_at: Time.zone.local(2026, 11, 16, 17, 0, 0),
    )
    create(:shift, employee: included, calendar_event: included_event)
    excluded_event = create(
      :calendar_event,
      starts_at: Time.zone.local(2026, 11, 16, 10, 0, 0),
      ends_at: Time.zone.local(2026, 11, 16, 18, 0, 0),
    )
    create(:shift, employee: excluded, calendar_event: excluded_event)

    intervals = described_class.new.intervals_for(pay_period:, employee_ids: [included.id])

    expect(intervals.map(&:employee_id).uniq).to eq([included.id])
  end

  it "omits a natural support shift from payable client intervals" do
    pay_period = pay_period_for(Date.new(2026, 11, 16), Date.new(2026, 11, 30))
    client = create(:client)
    support_contact = create(:client_support_contact, client: client)
    event = create(
      :calendar_event,
      starts_at: Time.zone.local(2026, 11, 18, 9, 0, 0),
      ends_at: Time.zone.local(2026, 11, 18, 17, 0, 0),
    )
    create(:event_participant, calendar_event: event, participant: client)
    create(:shift, calendar_event: event, employee: nil, support_contact: support_contact)

    intervals = described_class.new.intervals_for_clients(
      client_ids: [client.id],
      range_start: pay_period.starts_at,
      range_end: pay_period.ends_at,
    )

    expect(intervals).to eq([])
  end
end
