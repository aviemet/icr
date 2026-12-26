require "rails_helper"

RSpec.describe Payroll::Hours::Engine do
  it "uses actual clocked hours for payroll while leaving scheduled calendar event times unchanged" do
    employee = create(:employee)
    pay_period = PayPeriod.for_period_dates(Date.new(2026, 12, 1), Date.new(2026, 12, 14))
    scheduled_start = Time.zone.local(2026, 12, 2, 9, 0, 0)
    scheduled_end = Time.zone.local(2026, 12, 2, 13, 0, 0)
    event = create(:calendar_event, starts_at: scheduled_start, ends_at: scheduled_end)
    shift = create(:shift, employee: employee, calendar_event: event)

    ClockEntry.create!(
      shift: shift,
      employee: employee,
      clocked_in_at: Time.zone.local(2026, 12, 2, 9, 0, 0),
      clocked_out_at: Time.zone.local(2026, 12, 2, 15, 0, 0),
      status: "verified",
    )

    result = described_class.call(pay_period, [employee.id])
    expect(result[employee.id.to_s][:regular_hours]).to eq(6.0)
    expect(event.reload.starts_at).to eq(scheduled_start)
    expect(event.reload.ends_at).to eq(scheduled_end)
  end

  it "uses reconciled times over raw clocked times when supervisor reconciles" do
    employee = create(:employee)
    pay_period = PayPeriod.for_period_dates(Date.new(2026, 12, 1), Date.new(2026, 12, 14))
    event = create(
      :calendar_event,
      starts_at: Time.zone.local(2026, 12, 3, 9, 0, 0),
      ends_at: Time.zone.local(2026, 12, 3, 13, 0, 0),
    )
    shift = create(:shift, employee: employee, calendar_event: event)

    ClockEntry.create!(
      shift: shift,
      employee: employee,
      clocked_in_at: Time.zone.local(2026, 12, 3, 9, 0, 0),
      clocked_out_at: Time.zone.local(2026, 12, 3, 17, 0, 0),
      reconciled_starts_at: Time.zone.local(2026, 12, 3, 9, 0, 0),
      reconciled_ends_at: Time.zone.local(2026, 12, 3, 14, 0, 0),
      revision_reason_code: "Forgot to clock out",
      status: "verified",
    )

    result = described_class.call(pay_period, [employee.id])
    expect(result[employee.id.to_s][:regular_hours]).to eq(5.0)
  end

  it "pays hours clocked past the period end in the next period" do
    employee = create(:employee)
    closing = PayPeriod.for_period_dates(Date.new(2026, 12, 1), Date.new(2026, 12, 14))
    following = PayPeriod.for_period_dates(Date.new(2026, 12, 15), Date.new(2026, 12, 31))
    event = create(:calendar_event, starts_at: Time.zone.local(2026, 12, 14, 20), ends_at: Time.zone.local(2026, 12, 14, 23))
    ClockEntry.create!(
      shift: create(:shift, employee: employee, calendar_event: event),
      employee: employee,
      clocked_in_at: Time.zone.local(2026, 12, 14, 20),
      clocked_out_at: Time.zone.local(2026, 12, 15, 1),
      status: "verified",
    )

    expect(described_class.call(closing, [employee.id])[employee.id.to_s][:regular_hours]).to eq(4.0)
    expect(following.employee_ids).to eq([employee.id])
    expect(described_class.call(following, [employee.id])[employee.id.to_s][:regular_hours]).to eq(1.0)
  end

  it "gives review rows and reports the same hours payroll pays" do
    employee = create(:employee)
    pay_period = PayPeriod.for_period_dates(Date.new(2026, 12, 1), Date.new(2026, 12, 14))
    event = create(:calendar_event, starts_at: Time.zone.local(2026, 12, 2, 9), ends_at: Time.zone.local(2026, 12, 2, 13))
    shift = create(:shift, employee: employee, calendar_event: event)
    ClockEntry.create!(
      shift: shift,
      employee: employee,
      clocked_in_at: Time.zone.local(2026, 12, 2, 9),
      clocked_out_at: Time.zone.local(2026, 12, 2, 15),
      status: "verified",
    )

    paid = described_class.call(pay_period, [employee.id])[employee.id.to_s][:regular_hours]
    review_row = pay_period.shift_occurrences(pay_period.assigned_shifts).sole
    report_row = Reports::ShiftOccurrenceWindow.call(Date.new(2026, 12, 2)..Date.new(2026, 12, 2)).sole

    expect([review_row.duration_hours, report_row.duration_hours]).to eq([paid, paid])
    expect(review_row.scheduled_ends_at).to eq(event.ends_at)
    expect(review_row.occurrence_starts_at).to eq(event.starts_at)
  end
end
