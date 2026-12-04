require "rails_helper"

RSpec.describe OnCall::Shifts::Assign do
  let(:job_title) { create(:job_title) }
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha, bravo])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  def holder_on(time)
    OnCall::Period.holder_at(time)&.employee
  end

  def overlapping_pairs?
    OnCall::Period.order(:starts_at).to_a.each_cons(2).any? { |earlier, later| earlier.ends_at > later.starts_at }
  end

  it "assigns the rest of the active shift starting now" do
    result = described_class.call(employee_id: bravo.id, starts_at: Time.current, ends_at: pacific_time(2026, 12, 4, 9, 0))

    expect(result).to be_success
    expect(holder_on(pacific_time(2026, 12, 2, 10, 30))).to eq(bravo)
    expect(holder_on(pacific_time(2026, 12, 4, 9, 30))).to eq(alpha)
    expect(overlapping_pairs?).to be(false)
  end

  it "splits a shift into before, assigned, and after pieces" do
    described_class.call(employee_id: bravo.id, starts_at: pacific_time(2026, 12, 3, 9, 0), ends_at: pacific_time(2026, 12, 5, 9, 0))

    expect(holder_on(pacific_time(2026, 12, 3, 8, 0))).to eq(alpha)
    expect(holder_on(pacific_time(2026, 12, 4, 8, 0))).to eq(bravo)
    expect(holder_on(pacific_time(2026, 12, 5, 10, 0))).to eq(alpha)
    expect(overlapping_pairs?).to be(false)
  end

  it "accepts a window in the past" do
    result = described_class.call(employee_id: bravo.id, starts_at: pacific_time(2026, 12, 1, 9, 0), ends_at: pacific_time(2026, 12, 1, 17, 0))

    expect(result).to be_success
    expect(holder_on(pacific_time(2026, 12, 1, 12, 0))).to eq(bravo)
  end

  it "replaces several shifts the window spans and trims the edges" do
    described_class.call(employee_id: alpha.id, starts_at: pacific_time(2026, 12, 6, 0, 0), ends_at: pacific_time(2026, 12, 9, 0, 0))

    expect(holder_on(pacific_time(2026, 12, 5, 12, 0))).to eq(alpha)
    expect(holder_on(pacific_time(2026, 12, 8, 12, 0))).to eq(alpha)
    expect(holder_on(pacific_time(2026, 12, 10, 12, 0))).to eq(bravo)
    expect(overlapping_pairs?).to be(false)
  end

  it "keeps a logged call on the piece whose span contains it when a shift splits" do
    entry = OnCall::LogEntry.create!(
      occurred_at: pacific_time(2026, 12, 2, 9, 0), caller_name: "Caller", summary: "Needs help",
    )

    described_class.call(employee_id: bravo.id, starts_at: pacific_time(2026, 12, 1, 0, 0), ends_at: pacific_time(2026, 12, 2, 0, 0))

    period = entry.reload.on_call_period
    expect(period.starts_at).to eq(pacific_time(2026, 12, 2, 0, 0))
    expect(period.employee).to eq(alpha)
  end

  it "refuses to replace a shift that has logged calls" do
    row = OnCall::Period.holder_at(Time.current)
    OnCall::LogEntry.create!(
      occurred_at: pacific_time(2026, 12, 2, 9, 0),
      caller_name: "Caller",
      summary: "Needs help",
    )

    result = described_class.call(employee_id: bravo.id, starts_at: row.starts_at, ends_at: row.ends_at)

    expect(result).not_to be_success
    expect(result.errors[:base]).to match(/1 call logged on .*'s shift/)
    expect(OnCall::Period.exists?(row.id)).to be(true)
  end

  it "reports an end that is not after the start on the end field" do
    result = described_class.call(employee_id: bravo.id, starts_at: pacific_time(2026, 12, 3, 9, 0), ends_at: pacific_time(2026, 12, 3, 8, 0))

    expect(result.errors).to include(:ends_at)
  end

  it "reports a missing employee on the employee field" do
    result = described_class.call(employee_id: "", starts_at: Time.current, ends_at: 1.day.from_now)

    expect(result.errors).to include(:employee_id)
  end
end
