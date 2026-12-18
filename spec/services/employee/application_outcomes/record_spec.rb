require "rails_helper"

RSpec.describe Employee::ApplicationOutcomes::Record do
  it "closes the application with the reason and keeps applicant status" do
    employee = create(:employee)

    outcome = described_class.call(employee: employee, reason: "No references")

    expect(outcome.reason).to eq("No references")
    expect(outcome).to be_current
    employee.reload
    expect(employee).to be_applicant
    expect(employee.hiring_state).to eq("closed")
  end

  it "leaves hire eligibility untouched" do
    eligible = create(:employee)
    ineligible = create(:employee, :ineligible)

    described_class.call(employee: eligible, reason: "Took another job")
    described_class.call(employee: ineligible, reason: "Took another job")

    expect(eligible.reload.eligible_for_hire).to be(true)
    expect(eligible.ineligibility_reason).to be_nil
    expect(ineligible.reload.eligible_for_hire).to be(false)
    expect(ineligible.ineligibility_reason).to eq("Marked ineligible by factory trait.")
  end

  it "withdraws an open offer" do
    employee = create(:employee, :offered)

    described_class.call(employee: employee, reason: "Took another job")

    expect(employee.offers.open).to be_empty
    expect(employee.offers.last).to be_withdrawn
    expect(employee.reload.hiring_state).to eq("closed")
  end

  it "requires a reason" do
    employee = create(:employee)

    expect {
      described_class.call(employee: employee, reason: "")
    }.to raise_error(ActiveRecord::RecordInvalid)
    expect(employee.reload.hiring_state).to eq("open")
  end

  it "rejects a second current outcome" do
    employee = create(:employee, :application_closed)

    expect {
      described_class.call(employee: employee, reason: "Changed mind")
    }.to raise_error(ArgumentError, /already closed/)
  end
end
