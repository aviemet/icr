require "rails_helper"

RSpec.describe Evv::MissingPunches do
  include_context "with frozen time"

  it "lists the same shifts the close page counts as missing for a period" do
    Flipper.enable(:evv_clock)
    employee = create(:employee, :employed)
    client = create(:client)
    period_start, period_end = Payroll::Period.previous_period_dates(Time.zone.today)
    period = PayPeriod.for_period_dates(period_start, period_end)
    visit = ->(starts_at, owner_client) {
      create_shift_event(employee: employee, client: owner_client, starts_at: starts_at, ends_at: starts_at + 2.hours).shift
    }
    base = period.starts_at.in_time_zone
    missing = [visit.call(base + 9.hours, client), visit.call(period.ends_at.in_time_zone.beginning_of_day + 23.hours, client)]
    visit.call(base + 12.hours, nil)
    visit.call(base - 1.day, client)
    clocked = visit.call(base + 15.hours, client)
    ClockEntry.create!(shift: clocked, employee: employee, status: "verified", clocked_in_at: clocked.starts_at, clocked_out_at: clocked.ends_at)

    occurrences = period.shift_occurrences(period.assigned_shifts)

    expect(described_class.call(Shift.all, period: period)).to match_array(missing)
    expect(Evv::ClockRequirement.counts(occurrences)[:missing]).to eq(missing.size)
  end
end
