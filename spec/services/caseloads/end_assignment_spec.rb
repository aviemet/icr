require "rails_helper"

RSpec.describe Caseloads::EndAssignment do
  it "sets ends_at to the end of the supplied last day" do
    assignment = create(:clients_manager, starts_at: 1.week.ago.beginning_of_day)

    result = described_class.call(assignment: assignment, ends_at: Date.current)

    expect(result.success?).to be(true)
    expect(assignment.reload.ends_at.to_date).to eq(Date.current)
    expect(assignment.ends_at).to be_within(1.second).of(Date.current.end_of_day)
  end

  it "defaults ends_at to now when omitted" do
    freeze_time do
      assignment = create(:clients_manager, starts_at: 1.day.ago)

      result = described_class.call(assignment: assignment)

      expect(result.success?).to be(true)
      expect(assignment.reload.ends_at).to eq(Time.current)
    end
  end
end
