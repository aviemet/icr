require "rails_helper"

RSpec.describe Evv::Reconcile do
  it "requires a revision reason when adjusting reconciled times" do
    employee = create(:employee)
    shift = create(:shift, employee: employee)
    entry = ClockEntry.create!(
      shift: shift,
      employee: employee,
      clocked_in_at: 4.hours.ago,
      clocked_out_at: 1.hour.ago,
      status: "needs_review",
    )

    result = described_class.call(
      clock_entry: entry,
      reconciled_starts_at: 3.hours.ago,
      reconciled_ends_at: 1.hour.ago,
      verify: true,
    )

    expect(result.success?).to be(false)
    expect(result.error).to include("revision reason")
  end

  it "saves reconciled times and verifies the entry when a reason is given" do
    employee = create(:employee)
    shift = create(:shift, employee: employee)
    entry = ClockEntry.create!(
      shift: shift,
      employee: employee,
      clocked_in_at: 4.hours.ago,
      clocked_out_at: 1.hour.ago,
      status: "needs_review",
    )
    new_start = 3.hours.ago.change(usec: 0)
    new_end = 1.hour.ago.change(usec: 0)

    result = described_class.call(
      clock_entry: entry,
      reconciled_starts_at: new_start,
      reconciled_ends_at: new_end,
      revision_reason_code: "Forgot to clock in",
      verify: true,
    )

    expect(result.success?).to be(true)
    expect(entry.reload.status).to eq("verified")
    expect(entry.effective_starts_at).to eq(new_start)
    expect(entry.effective_ends_at).to eq(new_end)
    expect(entry.revision_reason_code).to eq("Forgot to clock in")
  end
end
