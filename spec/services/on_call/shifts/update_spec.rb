require "rails_helper"

RSpec.describe OnCall::Shifts::Update do
  let(:job_title) { create(:job_title) }
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }
  let(:first_shift) { OnCall::Period.rotation_source.find_by!(starts_at: pacific_time(2026, 11, 30)) }
  let(:second_shift) { OnCall::Period.rotation_source.find_by!(starts_at: pacific_time(2026, 12, 7)) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha, bravo])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  it "shrinks a shift and leaves a gap" do
    result = described_class.call(period: first_shift, attributes: { ends_at: pacific_time(2026, 12, 4, 0, 0) })

    expect(result).to be_success
    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 5, 12, 0))).to be_nil
    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 3, 12, 0))&.employee).to eq(alpha)
  end

  it "extends a shift into free time" do
    described_class.call(period: first_shift, attributes: { ends_at: pacific_time(2026, 12, 4, 0, 0) })

    result = described_class.call(period: first_shift, attributes: { ends_at: pacific_time(2026, 12, 6, 0, 0) })

    expect(result).to be_success
    expect(first_shift.reload.ends_at).to eq(pacific_time(2026, 12, 6, 0, 0))
  end

  it "refuses to extend into a neighbor and names it on the end field" do
    result = described_class.call(period: first_shift, attributes: { ends_at: pacific_time(2026, 12, 9, 0, 0) })

    expect(result).not_to be_success
    expect(result.errors[:ends_at]).to include(second_shift.employee.person.name)
    expect(first_shift.reload.ends_at).to eq(pacific_time(2026, 12, 7))
  end

  it "reports a start that runs into the previous shift on the start field" do
    result = described_class.call(period: second_shift, attributes: { starts_at: pacific_time(2026, 12, 5, 0, 0) })

    expect(result.errors).to include(:starts_at)
  end

  it "moves a manual shift and its override together" do
    OnCall::Shifts::Assign.call(employee_id: bravo.id, starts_at: pacific_time(2026, 12, 3, 9, 0), ends_at: pacific_time(2026, 12, 4, 9, 0))
    manual = OnCall::Period.override_source.last

    described_class.call(period: manual, attributes: { ends_at: pacific_time(2026, 12, 3, 20, 0) })

    expect(manual.reload.ends_at).to eq(pacific_time(2026, 12, 3, 20, 0))
    expect(manual.override.ends_at).to eq(pacific_time(2026, 12, 3, 20, 0))
  end

  it "edits a shift that has already ended" do
    OnCall::Period.rotation_source.where(starts_at: ...pacific_time(2026, 11, 30)).destroy_all
    past = OnCall::Period.create!(
      source: OnCall::Period::SOURCE_ROTATION, employee: bravo,
      starts_at: pacific_time(2026, 11, 20), ends_at: pacific_time(2026, 11, 27),
    )

    result = described_class.call(period: past, attributes: { ends_at: pacific_time(2026, 11, 25) })

    expect(result).to be_success
  end
end
