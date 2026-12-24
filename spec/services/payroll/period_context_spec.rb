require "rails_helper"

RSpec.describe Payroll::PeriodContext do
  def period_with_shift
    employee = create(:employee, :employed)
    client = create(:client, ihss_authorized_hours: 40)
    pay_period = create(
      :pay_period,
      starts_at: Time.zone.local(2024, 3, 11).beginning_of_day,
      ends_at: Time.zone.local(2024, 3, 24).end_of_day,
      finalized_at: nil,
    )
    timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
    event = create(
      :calendar_event,
      starts_at: Time.zone.local(2024, 3, 12, 9, 0, 0),
      ends_at: Time.zone.local(2024, 3, 12, 17, 0, 0),
    )
    event.event_participants.create!(participant: client)
    shift = create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)
    [pay_period, employee, client, timesheet, shift]
  end

  it "runs hours and the IHSS ledger once for repeated reads" do
    pay_period, employee, = period_with_shift
    context = described_class.for(pay_period)

    allow(Payroll::EmployeePeriodHours).to receive(:call).and_call_original

    context.hours
    context.hours
    context.ledger
    context.ledger
    allow(Payroll::IhssLedger).to receive(:call).and_call_original
    context.ihss_usage
    context.applied_by_occurrence
    context.live_summary

    expect(Payroll::EmployeePeriodHours).to have_received(:call).once
    expect(Payroll::IhssLedger).not_to have_received(:call)
    expect(context.hours).to have_key(employee.id.to_s)
  end

  it "reads snapshot pending_count for eligibility after calculate" do
    pay_period, employee, = period_with_shift
    admin = create(:user, :admin)
    pay_period.calculate!(admin)
    pay_period.reload

    allow(Payroll::EmployeePeriodHours).to receive(:call).and_call_original

    eligibility = described_class.for(pay_period).eligibility

    expect(eligibility[:finalize_blocked_reason]).to eq("pending_approvals")
    expect(pay_period.calculated_summary.deep_symbolize_keys[:pending_count]).to eq(1)
    expect(Payroll::EmployeePeriodHours).not_to have_received(:call)
    expect(described_class.for(pay_period).display_summary[:pending_count]).to eq(1)
    expect(employee).to be_present
  end

  it "counts pending facilitator reviews from the occurrences on the page" do
    pay_period, _employee, _client, _timesheet, shift = period_with_shift
    summary = described_class.for(pay_period).live_summary
    expect(summary[:facilitator_pending_shift_count]).to eq(1)
    expect(summary[:facilitator_pending_shift_count])
      .to eq(Payroll::PeriodSummary.call(pay_period)[:facilitator_pending_shift_count])

    ShiftOccurrenceApproval.approve!(shift: shift, occurrence_starts_at: shift.starts_at)

    expect(described_class.for(pay_period).live_summary[:facilitator_pending_shift_count]).to eq(0)
  end

  it "keeps unreviewed rows aligned with facilitator-progress occurrences" do
    pay_period, employee, _client, timesheet, shift = period_with_shift
    context = described_class.for(pay_period)
    queue = Payroll::EmployeeQueue.call(
      period: pay_period,
      employees: Employee.where(id: employee.id),
      total_count: 1,
      pagination: { pages: 1, current_page: 1 },
      exception_counts: context.exception_counts,
      hours: context.hours,
      occurrences: context.occurrences,
    )

    expect(queue[:facilitator_shift_count_by_employee][employee.id.to_s]).to eq(1)
    expect(queue[:unreviewed_shifts_by_timesheet][timesheet.id.to_s].pluck(:shift_id)).to eq([shift.id.to_s])
  end
end
