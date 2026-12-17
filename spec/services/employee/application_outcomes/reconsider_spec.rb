require "rails_helper"

RSpec.describe Employee::ApplicationOutcomes::Reconsider do
  it "supersedes the current outcome and reopens hiring" do
    employee = create(:employee, :declined)

    described_class.call(employee: employee)

    employee.reload
    expect(employee.current_application_outcome).to be_nil
    expect(employee.hiring_state).to eq("open")
    expect(employee.eligible_for_hire).to be(true)
    expect(employee.application_outcomes.where.not(superseded_at: nil).count).to eq(1)
  end
end
