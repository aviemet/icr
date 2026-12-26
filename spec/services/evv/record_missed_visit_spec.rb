require "rails_helper"

RSpec.describe Evv::RecordMissedVisit do
  include_context "with frozen time"

  let(:employee) { create(:employee, :employed) }
  let(:day) { 2.days.ago.beginning_of_day }
  let(:shift) { create_shift_event(employee: employee, client: create(:client), starts_at: day + 9.hours, ends_at: day + 13.hours).shift }

  before { Flipper.enable(:evv_clock) }

  def record(**overrides)
    described_class.call(
      shift: shift, starts_at: (day + 9.hours).iso8601, ends_at: (day + 12.hours).iso8601,
      revision_reason_code: "Forgot to clock in", **overrides,
    )
  end

  it "holds the employee's times for review, flagged as typed in" do
    entry = record(note: "Phone died").clock_entry

    expect(entry).to be_needs_review
    expect(entry).to have_attributes(clocked_in_at: day + 9.hours, clocked_out_at: day + 12.hours, employee_note: "Phone died", variance_minutes: -60)
    expect(entry.review_reasons).to eq(%w[manual_entry end_variance duration_variance])
  end

  it "verifies a reviewer's times and pays them in place of the schedule" do
    paid_hours = -> { Shift.find(shift.id).occurrences_between(day, day + 1.day).sum(&:duration_hours) }
    expect(paid_hours.call).to eq(4)

    expect(record(verify: true).clock_entry).to be_verified

    expect(paid_hours.call).to eq(3)
    expect(Evv::ClockRequirement.issue_for(Shift.find(shift.id))).to be_nil
  end

  it "clears the approval that was given for the scheduled hours" do
    timesheet = shift.reload.timesheet || create(:timesheet, employee: employee).tap { |sheet| shift.update!(timesheet: sheet) }
    timesheet.update!(approved_at: Time.current)

    record

    expect(timesheet.reload.approved_at).to be_nil
  end

  it "refuses times that cannot describe the visit" do
    {
      { ends_at: "" } => :times_required,
      { ends_at: "25:99" } => :invalid_time,
      { ends_at: 1.hour.from_now.iso8601 } => :future_visit,
      { ends_at: (day + 9.hours).iso8601 } => :end_before_start,
      { starts_at: (day + 33.hours).iso8601, ends_at: (day + 36.hours).iso8601 } => :outside_shift,
      { revision_reason_code: "Because" } => :reason_required,
    }.each do |overrides, error|
      expect(record(**overrides).error).to eq(I18n.t("evv.errors.#{error}"))
    end
    expect(ClockEntry.count).to eq(0)
  end

  it "refuses a shift that is still running or already clocked" do
    shift.calendar_event.update!(starts_at: 3.hours.ago, ends_at: 1.hour.from_now)
    expect(record.error).to eq(I18n.t("evv.errors.not_missing"))

    ClockEntry.create!(shift: shift, employee: employee, clocked_in_at: 3.hours.ago)
    expect(described_class.call(shift: Shift.find(shift.id), starts_at: nil, ends_at: nil, revision_reason_code: nil).error)
      .to eq(I18n.t("evv.errors.already_clocked"))
  end

  it "refuses a finalized period, and leaves the shift off the missing list" do
    shift
    expect(Evv::MissingPunches.call(Shift.all)).to eq([shift])

    period = shift.reload.timesheet&.pay_period || PayPeriod.for_period_dates(day.to_date, day.to_date)
    period.update_columns(finalized_at: Time.current) # rubocop:disable Rails/SkipsModelValidations

    expect(record(shift: Shift.find(shift.id)).error).to eq(I18n.t("evv.errors.period_finalized"))
    expect(Evv::MissingPunches.call(Shift.all)).to be_empty
  end
end
