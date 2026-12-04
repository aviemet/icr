require "rails_helper"

RSpec.describe OnCall::SettingsPanel do
  let(:job_title) { create(:job_title) }
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha, bravo])
  end

  it "returns rotation shifts and cover shifts for the calendar, each tied to its override" do
    OnCall::Periods::EnsureThrough.call(now: Time.current)
    OnCall::Shifts::Assign.call(
      employee_id: bravo.id,
      starts_at: pacific_time(2026, 12, 3, 9, 0),
      ends_at: pacific_time(2026, 12, 4, 9, 0),
    )

    periods = described_class.call[:periods]
    cover = periods.find { |period| period[:source] == OnCall::Period::SOURCE_OVERRIDE }

    expect(periods.pluck(:source).uniq).to contain_exactly("rotation", "override")
    expect(cover[:override_id]).to eq(OnCall::Override.last.id)
    expect(cover[:employee_name]).to eq(bravo.person.name)
    expect(cover[:employee_color]).to eq(bravo.color)
    expect(periods.pluck(:id)).to eq(periods.pluck(:id).uniq)
    expect(periods.each_cons(2).all? { |earlier, later| Time.zone.parse(earlier[:ends_at]) <= Time.zone.parse(later[:starts_at]) }).to be(true)
  end

  it "reports who holds the shift right now and offers company and job title requirements" do
    OnCall::Periods::EnsureThrough.call(now: Time.current)
    create(:requirement, name: "CPR")

    panel = described_class.call

    expect(panel[:current][:employee_name]).to eq(alpha.person.name)
    expect(panel[:current][:employee_slug]).to eq(alpha.slug)
    expect(panel[:current][:overridden]).to be(false)
    expect(panel[:requirements].pluck(:name)).to eq(["CPR"])
  end

  it "reports no current holder inside a gap" do
    OnCall::Period.create!(
      source: OnCall::Period::SOURCE_ROTATION,
      employee: alpha,
      starts_at: pacific_time(2026, 12, 5),
      ends_at: pacific_time(2026, 12, 7),
    )

    expect(described_class.call[:current]).to be_nil
  end

  it "omits shifts that ended before last month" do
    old_row = OnCall::Period.create!(
      source: OnCall::Period::SOURCE_ROTATION,
      employee: alpha,
      starts_at: pacific_time(2026, 9, 7),
      ends_at: pacific_time(2026, 9, 14),
    )

    expect(described_class.call[:periods].pluck(:id)).not_to include(old_row.id)
  end
end
