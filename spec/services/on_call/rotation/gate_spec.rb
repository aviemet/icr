require "rails_helper"

RSpec.describe OnCall::Rotation::Gate do
  let(:job_title) { create(:job_title) }
  let(:employee) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:requirement) { create(:requirement, name: "CPR") }

  before do
    create(:requirement_item, :credential, requirement: requirement, credential_type: :drivers_license)
  end

  it "passes everyone when no requirements are selected" do
    Setting.on_call_requirement_ids = []

    expect(described_class.call(employee)).to be(true)
  end

  it "blocks an employee who has not met a selected requirement" do
    Setting.on_call_requirement_ids = [requirement.id]

    expect(described_class.call(employee)).to be(false)
  end

  it "passes an employee who meets every selected requirement" do
    Setting.on_call_requirement_ids = [requirement.id]
    create(:employee_credential, employee: employee, credential_type: :drivers_license, expires_on: 1.year.from_now)

    expect(described_class.call(employee)).to be(true)
  end

  it "ignores requirements that are not selected" do
    Setting.on_call_requirement_ids = []
    create(:requirement, name: "Unselected").tap do |other|
      create(:requirement_item, :credential, requirement: other, credential_type: :professional_license)
    end

    expect(described_class.call(employee)).to be(true)
  end
end
