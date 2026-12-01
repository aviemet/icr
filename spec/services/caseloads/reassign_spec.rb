require "rails_helper"

RSpec.describe Caseloads::Reassign do
  it "ends the current assignment and starts a new one with supplied dates" do
    client = create(:client)
    current = create(:employee)
    incoming = create(:employee)
    assignment = create(
      :clients_manager,
      client: client,
      manager: current,
      starts_at: 1.week.ago.beginning_of_day,
      ends_at: nil,
    )

    result = described_class.call(
      assignment: assignment,
      new_manager_id: incoming.id,
      ends_at: Date.current,
      starts_at: Date.current + 1.day,
    )

    expect(result.success?).to be(true)
    expect(assignment.reload.ends_at.to_date).to eq(Date.current)
    expect(result.new_assignment.manager_id).to eq(incoming.id)
    expect(result.new_assignment.starts_at.to_date).to eq(Date.current + 1.day)
    expect(result.new_assignment.ends_at).to be_nil
  end

  it "rejects when the first day is not after the last day" do
    assignment = create(:clients_manager, starts_at: 1.week.ago)

    result = described_class.call(
      assignment: assignment,
      new_manager_id: create(:employee).id,
      ends_at: Date.current,
      starts_at: Date.current,
    )

    expect(result.success?).to be(false)
    expect(result.error_message).to eq(I18n.t("caseloads.reassign.starts_not_after_ends"))
  end

  it "reassigns immediately when dates are omitted" do
    freeze_time do
      assignment = create(:clients_manager, starts_at: 1.day.ago)
      incoming = create(:employee)

      result = described_class.call(
        assignment: assignment,
        new_manager_id: incoming.id,
      )

      expect(result.success?).to be(true)
      expect(assignment.reload.ends_at).to eq(Time.current)
      expect(result.new_assignment.starts_at).to eq(1.second.from_now)
    end
  end
end
