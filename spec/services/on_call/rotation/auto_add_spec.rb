require "rails_helper"

RSpec.describe OnCall::Rotation::AutoAdd do
  let(:job_title) { create(:job_title) }
  let!(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    ActiveJob::Base.queue_adapter = :test
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7, auto_add: true)
    set_rotation_members!([alpha])
  end

  it "appends new matching employees after the existing order, sorted by name" do
    zulu = create_on_call_employee(last_name: "Zulu", job_title: job_title)
    bravo = create_on_call_employee(last_name: "Bravo", job_title: job_title)

    added = described_class.call

    expect(added).to eq([bravo, zulu])
    expect(OnCall::RotationMember.ordered.map(&:employee)).to eq([alpha, bravo, zulu])
    expect(OnCall::RotationMember.ordered.pluck(:position)).to eq([0, 1, 2])
  end

  it "adds nobody while the toggle is off" do
    Setting.on_call_auto_add_members = false
    create_on_call_employee(last_name: "Bravo", job_title: job_title)

    expect(described_class.call).to eq([])
    expect(OnCall::RotationMember.count).to eq(1)
  end

  it "adds nobody while on-call is off" do
    Setting.on_call_enabled = false
    create_on_call_employee(last_name: "Bravo", job_title: job_title)

    expect(described_class.call).to eq([])
  end

  it "skips employees an admin removed" do
    removed = create_on_call_employee(last_name: "Bravo", job_title: job_title)
    Setting.on_call_removed_employee_ids = [removed.id]

    expect(described_class.call).to eq([])
  end

  it "skips employees outside the chosen job titles" do
    create_on_call_employee(last_name: "Bravo", job_title: create(:job_title))

    expect(described_class.call).to eq([])
  end

  it "adds only employees who pass the requirement gate" do
    requirement = create(:requirement, name: "License")
    create(:requirement_item, :credential, requirement: requirement, credential_type: :drivers_license)
    Setting.on_call_requirement_ids = [requirement.id]
    qualified = create_on_call_employee(last_name: "Bravo", job_title: job_title)
    create(:employee_credential, employee: qualified, credential_type: :drivers_license, expires_on: 1.year.from_now)
    create_on_call_employee(last_name: "Charlie", job_title: job_title)

    expect(described_class.call).to eq([qualified])
  end

  it "adds a member who qualifies later and leaves existing members when they stop qualifying" do
    requirement = create(:requirement, name: "License")
    create(:requirement_item, :credential, requirement: requirement, credential_type: :drivers_license)
    Setting.on_call_requirement_ids = [requirement.id]
    bravo = create_on_call_employee(last_name: "Bravo", job_title: job_title)

    expect(described_class.call).to eq([])

    create(:employee_credential, employee: bravo, credential_type: :drivers_license, expires_on: 1.year.from_now)
    expect(described_class.call).to eq([bravo])

    bravo.credentials.each { |credential| credential.update!(expires_on: 1.day.ago) }
    expect(described_class.call).to eq([])
    expect(OnCall::RotationMember.exists?(employee_id: bravo.id)).to be(true)
  end

  it "regenerates future shifts from now when members join" do
    OnCall::Periods::EnsureThrough.call(now: Time.current)
    bravo = create_on_call_employee(last_name: "Bravo", job_title: job_title)

    described_class.call

    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 9, 9, 0))&.employee).to eq(bravo)
  end

  it "leaves the schedule alone when apply_edit is false" do
    OnCall::Periods::EnsureThrough.call(now: Time.current)
    create_on_call_employee(last_name: "Bravo", job_title: job_title)

    described_class.call(apply_edit: false)

    expect(OnCall::Period.holder_at(pacific_time(2026, 12, 9, 9, 0))&.employee).to eq(alpha)
  end
end
