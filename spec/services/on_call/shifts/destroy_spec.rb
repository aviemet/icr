require "rails_helper"

RSpec.describe OnCall::Shifts::Destroy do
  let(:job_title) { create(:job_title) }
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }
  let(:manual) do
    OnCall::Shifts::Assign.call(employee_id: bravo.id, starts_at: pacific_time(2026, 12, 3, 9, 0), ends_at: pacific_time(2026, 12, 4, 9, 0)).shift
  end

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha, bravo])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  it "puts the rotation person back for that time" do
    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 3, 12, 0)).employee).to eq(alpha)

    manual
    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 3, 12, 0)).employee).to eq(bravo)

    described_class.call(period: manual)

    holder = OnCall::Period.holder_at(pacific_time(2026, 12, 3, 12, 0))
    expect(holder).to be_present
    expect(holder.source).to eq(OnCall::Period::SOURCE_ROTATION)
    expect(holder.employee).to eq(alpha)
  end

  it "refuses when calls are logged on the shift" do
    shift = OnCall::Shifts::Assign.call(
      employee_id: bravo.id, starts_at: pacific_time(2026, 12, 1, 0, 0), ends_at: pacific_time(2026, 12, 2, 0, 0),
    ).shift
    OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 1, 12, 0), caller_name: "Caller", summary: "Help")

    result = described_class.call(period: shift)

    expect(result.errors[:base]).to include("1 call logged on this shift")
    expect(OnCall::Period.exists?(shift.id)).to be(true)
  end

  it "refuses to undo a rotation shift" do
    result = described_class.call(period: OnCall::Period.rotation_source.first)

    expect(result).not_to be_success
    expect(OnCall::Period.rotation_source.count).to be_positive
  end
end
