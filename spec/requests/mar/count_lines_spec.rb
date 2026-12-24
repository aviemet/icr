require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/mar/count_lines" do
  include_context "with frozen time"

  let(:client) { create(:client) }
  let(:director) { mar_staff(title: "Director") }
  let(:witness) { mar_staff(title: "Facilitator").last }
  let(:prescription) { scheduled_prescription(client:, controlled_schedule: :ii, track_inventory: true) }
  let(:line) do
    create(:mar_count_line, prescription:, count: create(:mar_count, client:), expected: 20, counted: 18, explanation: "Two dropped")
  end
  let!(:notification) do
    create(:notification, user: director.first, subject: line, kind: "mar_discrepancy", requires_acknowledgement: true)
  end

  before do
    Flipper.enable(:medication_administration)
    Mar::Inventory.record!(prescription:, kind: :received, quantity: 20, performed_by: director.last)
    sign_in director.first
  end

  def error_keys
    (session[:inertia_errors] || {}).keys.map(&:to_s)
  end

  def resolve(**params)
    post resolve_mar_count_line_url(line), params:
  end

  it "requires a resolution" do
    resolve(resolution: "")

    expect(error_keys).to include("resolution")
    expect(line.reload).not_to be_resolved
  end

  it "resolves without touching stock when no correction is requested" do
    resolve(resolution: "Found in the second bottle")

    expect(line.reload).to be_resolved
    expect(prescription.reload.on_hand).to eq(20)
    expect(notification.reload).to be_acknowledged
  end

  it "requires step-up, then a witness, before correcting stock" do
    resolve(resolution: "Wasted", apply_correction: "1")
    expect(error_keys).to include("step_up_password")

    resolve(resolution: "Wasted", apply_correction: "1", step_up_password: MarSpecHelpers::MAR_PASSWORD)
    expect(error_keys).to include("witness_password")

    expect(line.reload).not_to be_resolved
    expect(prescription.reload.on_hand).to eq(20)
  end

  it "applies the discrepancy to the ledger once verified" do
    resolve(
      resolution: "Wasted", apply_correction: "1", step_up_password: MarSpecHelpers::MAR_PASSWORD,
      witness_id: witness.id, witness_password: MarSpecHelpers::MAR_PASSWORD,
    )

    expect(line.reload).to be_resolved
    expect(prescription.reload.on_hand).to eq(18)
    expect(prescription.mar_inventory_entries.kind_count_correction.sole.witness_id).to eq(witness.id)
  end

  it "refuses a stock correction from a title without the adjust grant" do
    sign_in mar_staff(title: "Facilitator").first

    resolve(resolution: "Wasted", apply_correction: "1")

    expect(line.reload).not_to be_resolved
    expect(prescription.reload.on_hand).to eq(20)
  end

  it "refuses attendants" do
    attendant = mar_staff
    attend!(attendant.last, client)
    sign_in attendant.first

    resolve(resolution: "Looks fine")

    expect(line.reload).not_to be_resolved
  end
end
