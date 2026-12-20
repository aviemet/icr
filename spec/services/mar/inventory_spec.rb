require "rails_helper"

RSpec.describe Mar::Inventory do
  let(:client) { create(:client) }
  let(:employee) { mar_staff.last }
  let(:witness) { mar_staff(title: "Facilitator").last }
  let(:prescription) { scheduled_prescription(client:, controlled_schedule: :ii, track_inventory: true) }

  it "keeps every balance_after equal to the running sum of signed quantities" do
    [[:received, 30], [:administered, 1], [:wasted, 0.5], [:adjustment, -2], [:received, 10]].each_with_index do |(kind, quantity), index|
      travel_to(Time.current + index.seconds) do
        described_class.record!(prescription:, kind:, quantity:, performed_by: employee, witness:, reason: "Spec entry")
      end
    end

    entries = prescription.mar_inventory_entries.ledger_order.to_a
    running = entries.each_with_object([]) { |entry, sums| sums << ((sums.last || 0) + entry.quantity) }
    expect(entries.map(&:balance_after)).to eq(running)
    expect(entries.map(&:quantity).map(&:to_f)).to eq([30.0, -1.0, -0.5, -2.0, 10.0])
    expect(prescription.on_hand).to eq(36.5)
  end

  it "refuses a debit that would make the count negative" do
    described_class.record!(prescription:, kind: :received, quantity: 1, performed_by: employee)

    expect {
      described_class.record!(prescription:, kind: :administered, quantity: 2, performed_by: employee)
    }.to raise_error(Mar::Inventory::InsufficientStock)
    expect(prescription.on_hand).to eq(1)
  end
end
