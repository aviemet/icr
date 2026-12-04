require "rails_helper"

RSpec.describe Dashboard::Stats do
  let(:job_title) { create(:job_title) }
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }
  let(:admin) { create(:user).tap { |user| user.add_role(:admin) } }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha, bravo])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  it "shows the same holder and phone as the on-call resolver" do
    OnCall::Shifts::Assign.call(
      employee_id: bravo.id,
      starts_at: pacific_time(2026, 12, 2, 10, 0),
      ends_at: pacific_time(2026, 12, 2, 12, 0),
      reason: "Covering",
    )

    dashboard_on_call = described_class.new(admin).payload.on_call
    resolved = OnCall::CurrentAssignment.call

    expect(dashboard_on_call.employee).to eq(resolved.employee)
    expect(dashboard_on_call.phone).to eq(resolved.phone)
    expect(dashboard_on_call.overridden).to be(true)
    expect(dashboard_on_call.rotation_employee).to eq(alpha)
  end

  it "omits the on-call block when on-call is disabled" do
    Setting.on_call_enabled = false

    expect(described_class.new(admin).payload.on_call).to be_nil
  end
end
