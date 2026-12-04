require "rails_helper"

RSpec.describe OnCall::Periods::EnsureThrough do
  let(:job_title) { create(:job_title) }
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha, bravo])
  end

  it "creates the current cycle and the horizon of later cycles" do
    described_class.call(now: Time.current)

    rows = OnCall::Period.rotation_source.order(:starts_at)
    expect(rows.count).to eq(OnCall::Periods::EnsureThrough::HORIZON_CYCLES + 1)
    expect(rows.first.starts_at).to eq(pacific_time(2026, 11, 30))
    expect(rows.first.employee).to eq(alpha)
    expect(rows.second.employee).to eq(bravo)
  end

  it "adds no rows when run again" do
    described_class.call(now: Time.current)

    expect { described_class.call(now: Time.current) }.not_to change(OnCall::Period, :count)
  end

  it "never rewrites a row whose span has started when the rotation order changes" do
    described_class.call(now: Time.current)
    started_row = OnCall::Period.rotation_source.find_by!(starts_at: pacific_time(2026, 11, 30))

    set_rotation_members!([bravo, alpha])
    described_class.call(now: Time.current)

    expect(started_row.reload.employee).to eq(alpha)
  end

  it "creates nothing when on-call is disabled" do
    Setting.on_call_enabled = false

    expect { described_class.call(now: Time.current) }.not_to change(OnCall::Period, :count)
  end

  it "leaves a gap alone after a shift is shrunk" do
    described_class.call(now: Time.current)
    first_row = OnCall::Period.rotation_source.find_by!(starts_at: pacific_time(2026, 11, 30))
    first_row.update!(ends_at: pacific_time(2026, 12, 4))

    expect { described_class.call(now: Time.current) }.not_to change(OnCall::Period, :count)
    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 5, 12, 0))).to be_nil
  end

  it "skips a cycle that any shift already occupies" do
    OnCall::Period.create!(
      source: OnCall::Period::SOURCE_ROTATION, employee: alpha,
      starts_at: pacific_time(2026, 12, 1), ends_at: pacific_time(2026, 12, 2),
    )

    described_class.call(now: Time.current)

    expect(OnCall::Period.where(starts_at: pacific_time(2026, 11, 30)).count).to eq(0)
  end
end
