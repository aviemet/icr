require "rails_helper"

RSpec.describe Employee::ApplicationOutcomes::Record do
  it "creates a declined outcome and keeps applicant status" do
    employee = create(:employee)

    outcome = described_class.call(
      employee: employee,
      kind: :declined,
      reason: "No references",
      eligible_for_hire: false,
    )

    expect(outcome).to be_declined
    expect(outcome).to be_current
    employee.reload
    expect(employee).to be_applicant
    expect(employee.hiring_state).to eq("declined")
    expect(employee.ineligibility_reason).to eq("No references")
  end

  it "rejects a second current outcome" do
    employee = create(:employee, :declined)

    expect {
      described_class.call(
        employee: employee,
        kind: :withdrawn,
        reason: "Changed mind",
        eligible_for_hire: false,
      )
    }.to raise_error(ArgumentError, /already closed/)
  end
end
