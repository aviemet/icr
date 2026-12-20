require "rails_helper"

RSpec.describe Mar::RecordCount do
  let(:client) { create(:client) }
  let(:counter) { mar_staff }
  let(:user) { counter.first }
  let(:employee) { counter.last }
  let(:witness) { mar_staff(title: "Facilitator").last }
  let(:facilitator) { mar_staff(title: "Facilitator") }
  let(:prescription) { scheduled_prescription(client:, controlled_schedule: :ii, track_inventory: true) }

  before do
    Setting.mar_require_active_shift = false
    Setting.mar_requirement_ids = []
    Setting.notifications_mar_discrepancy = true
    attend!(employee, client)
    Mar::Inventory.record!(prescription:, kind: :received, quantity: 20, performed_by: employee)
    manage!(facilitator.last, client)
  end

  def count(counted:, explanation: nil, witness_password: MarSpecHelpers::MAR_PASSWORD)
    described_class.call(
      user:, client:, step_up: fresh_step_up(user), request: nil,
      params: {
        witness_id: witness.id,
        witness_password:,
        lines: { prescription.id => { counted:, explanation: } },
      },
    )
  end

  it "requires the witness to verify with their own password" do
    result = count(counted: 20, witness_password: "wrong")

    expect(result.errors).to include(:witness_password)
    expect(client.mar_counts).to be_empty
  end

  it "requires an explanation when the count differs" do
    expect(count(counted: 18).errors).to include(:"lines.#{prescription.id}.explanation")
  end

  it "records an unresolved discrepancy and alerts facilitators with an acknowledgement" do
    result = count(counted: 18, explanation: "Two tablets dropped")

    line = result.count.lines.sole
    expect(line.discrepancy).to eq(-2)
    expect(Mar::CountLine.unresolved).to contain_exactly(line)
    notification = Notification.find_by!(subject: line, user: facilitator.first)
    expect(notification).to have_attributes(kind: "mar_discrepancy", severity: "critical", requires_acknowledgement: true)
  end

  it "records a balanced count without a discrepancy" do
    result = count(counted: 20)

    expect(result).to be_success
    expect(Mar::CountLine.unresolved).to be_empty
    expect(Notification.where(kind: "mar_discrepancy")).to be_empty
  end
end
