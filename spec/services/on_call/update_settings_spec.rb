require "rails_helper"

RSpec.describe OnCall::UpdateSettings do
  let(:job_title) { create(:job_title) }
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha, bravo])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  it "requires a job title and start date before on-call can be enabled" do
    Setting.on_call_enabled = false
    result = described_class.call(
      attributes: { on_call_enabled: true, on_call_job_title_ids: [""], on_call_rotation_starts_on: "" },
    )

    expect(result).not_to be_success
    expect(result.errors).to include("Choose at least one on-call job title", "Choose the rotation start date")
    expect(Setting.on_call_enabled?).to be(false)
  end

  it "turns the feature on from the header toggle before it is configured" do
    Setting.on_call_enabled = false
    Setting.on_call_job_title_ids = []
    Setting.on_call_rotation_starts_on = nil

    result = described_class.call(attributes: { on_call_enabled: true })

    expect(result).to be_success
    expect(Setting.on_call_enabled?).to be(true)
    expect(OnCall::Schedule.new.enabled?).to be(false)
  end

  it "applies a duration change from now and keeps the shift already worked" do
    described_class.call(attributes: { on_call_duration_days: 14 })

    worked_row = OnCall::Period.rotation_source.find_by!(starts_at: pacific_time(2026, 11, 30))
    expect(worked_row.ends_at).to eq(Time.current)
    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 10, 9, 0))&.employee).to eq(alpha)
    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 15, 9, 0))&.employee).to eq(bravo)
  end

  it "regenerates the schedule from the new settings when the settings cache is on" do
    allow(RailsSettings.config).to receive(:cache_storage).and_return(ActiveSupport::Cache::MemoryStore.new)
    Setting.clear_cache

    described_class.call(attributes: { on_call_duration_days: "14" })

    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 10, 9, 0))&.employee).to eq(alpha)
    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 15, 9, 0))&.employee).to eq(bravo)
  end

  it "does not regenerate the schedule when the submitted values equal the saved ones" do
    adjusted = OnCall::Period.rotation_source.find_by!(starts_at: pacific_time(2026, 11, 30))
    adjusted.update!(ends_at: pacific_time(2026, 12, 4))

    described_class.call(attributes: { on_call_duration_days: "7", on_call_phone_mode: "shared" })

    expect(adjusted.reload.ends_at).to eq(pacific_time(2026, 12, 4))
  end

  it "leaves existing periods alone when only the label changes" do
    rows_before = OnCall::Period.rotation_source.pluck(:id, :ends_at)

    described_class.call(
      attributes: { on_call_label: "Pager" },
    )

    expect(OnCall::Period.rotation_source.pluck(:id, :ends_at)).to match_array(rows_before)
  end

  it "reads the checked switch value from a browser form as enabled" do
    Setting.on_call_enabled = false

    result = described_class.call(attributes: { on_call_enabled: "on" })

    expect(result).to be_success
    expect(Setting.on_call_enabled?).to be(true)
  end

  it "falls back to the default label when the label is blank" do
    described_class.call(attributes: { on_call_label: "  " })

    expect(Setting.on_call_label).to eq("On-Call Emergency Contact")
  end

  context "with a second eligible job title" do
    let(:director_title) { create(:job_title) }
    let(:director) { create_on_call_employee(last_name: "Director", job_title: director_title) }

    it "lets employees from either title join the rotation" do
      result = described_class.call(
        attributes: { on_call_job_title_ids: [job_title.id, director_title.id] },
        employee_ids: [alpha.id, director.id],
      )

      expect(result).to be_success
      expect(OnCall::RotationMember.ordered.pluck(:employee_id)).to eq([alpha.id, director.id])
    end

    it "refuses a rotation member outside the chosen titles" do
      result = described_class.call(
        attributes: {},
        employee_ids: [alpha.id, director.id],
      )

      expect(result).not_to be_success
      expect(result.errors).to include("Only employees with an on-call job title can join the rotation")
      expect(OnCall::RotationMember.ordered.pluck(:employee_id)).to eq([alpha.id, bravo.id])
    end
  end

  it "applies a member reorder from now in the same save" do
    result = described_class.call(attributes: {}, employee_ids: [bravo.id, alpha.id])

    expect(result).to be_success
    expect(OnCall::Period.holder_at(Time.current)&.employee).to eq(bravo)
    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 8, 9, 0))&.employee).to eq(alpha)
  end

  context "with auto-add on" do
    before do
      ActiveJob::Base.queue_adapter = :test
      Setting.on_call_auto_add_members = true
    end

    it "adds new matching employees in the same save" do
      charlie = create_on_call_employee(last_name: "Charlie", job_title: job_title)

      described_class.call(attributes: { on_call_label: "Pager" })

      expect(OnCall::RotationMember.ordered.map(&:employee)).to eq([alpha, bravo, charlie])
      expect(OnCall::Period.holder_at(pacific_time(2026, 12, 15, 9, 0))&.employee).to eq(charlie)
    end

    it "keeps an employee removed in the rotation form out until added back" do
      described_class.call(attributes: {}, employee_ids: [alpha.id])

      expect(OnCall::RotationMember.pluck(:employee_id)).to eq([alpha.id])
      expect(Setting.on_call_removed_employee_ids).to eq([bravo.id])

      described_class.call(attributes: {}, employee_ids: [alpha.id, bravo.id])

      expect(OnCall::RotationMember.ordered.pluck(:employee_id)).to eq([alpha.id, bravo.id])
      expect(Setting.on_call_removed_employee_ids).to eq([])
    end
  end

  it "adds nobody automatically with auto-add off" do
    create_on_call_employee(last_name: "Charlie", job_title: job_title)

    described_class.call(attributes: { on_call_label: "Pager" })

    expect(OnCall::RotationMember.count).to eq(2)
  end

  it "stores the auto-add toggle and gating requirements" do
    requirement = create(:requirement, name: "CPR")

    described_class.call(attributes: { on_call_auto_add_members: "false", on_call_requirement_ids: [requirement.id, ""] })

    expect(Setting.on_call_auto_add_members).to be(false)
    expect(Setting.on_call_requirement_ids).to eq([requirement.id])
  end

  it "switches on-call off and ends the current period" do
    result = described_class.call(attributes: { on_call_enabled: false })

    expect(result).to be_success
    expect(Setting.on_call_enabled?).to be(false)
    expect(OnCall::Period.holder_at(Time.current)).to be_nil
  end
end
