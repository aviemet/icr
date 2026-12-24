require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/clients/:client_slug/prescriptions/:prescription_id/inventory_entries" do
  include_context "with frozen time"

  let(:client) { create(:client) }
  let(:attendant) { mar_staff }
  let(:witness) { mar_staff(title: "Facilitator").last }
  let(:witnessed) { { witness_id: witness.id, witness_password: MarSpecHelpers::MAR_PASSWORD } }
  let(:prescription) { scheduled_prescription(client:, track_inventory: true) }

  before do
    Flipper.enable(:medication_administration)
    attend!(attendant.last, client)
    sign_in attendant.first
  end

  def stock(quantity)
    Mar::Inventory.record!(prescription:, kind: :received, quantity:, performed_by: attendant.last)
  end

  def submit(kind, quantity, **params)
    post client_prescription_inventory_entries_url(client, prescription), params: { kind:, quantity:, **params }
  end

  def error_keys
    (session[:inertia_errors] || {}).keys.map(&:to_s)
  end

  it "adds received stock" do
    submit("received", 30)

    expect(prescription.reload.on_hand).to eq(30)
  end

  it "requires a reason, then a witness, to waste stock" do
    stock(10)

    submit("wasted", 1)
    expect(error_keys).to include("reason")
    submit("wasted", 1, reason: "Dropped")
    expect(error_keys).to include("witness_password")
    expect(prescription.reload.on_hand).to eq(10)

    submit("wasted", 1, reason: "Dropped", **witnessed)
    expect(prescription.reload.on_hand).to eq(9)
  end

  it "leaves stock alone when wasting more than is on hand" do
    stock(1)

    submit("wasted", 5, reason: "Dropped", **witnessed)

    expect(error_keys).to include("base")
    expect(prescription.reload.on_hand).to eq(1)
  end

  it "rejects kinds that only the system writes" do
    submit("void_reversal", 5)

    expect(error_keys).to include("kind")
    expect(prescription.mar_inventory_entries).to be_empty
  end

  it "refuses adjustments from a title without the adjust grant" do
    stock(10)

    submit("adjustment", -2, reason: "Recount", **witnessed)

    expect(prescription.reload.on_hand).to eq(10)
  end

  context "with a controlled medication" do
    let(:prescription) { scheduled_prescription(client:, track_inventory: true, controlled_schedule: :ii) }

    it "requires step-up and a witness even to receive stock" do
      submit("received", 30)
      expect(error_keys).to include("step_up_password")
      submit("received", 30, step_up_password: MarSpecHelpers::MAR_PASSWORD)
      expect(error_keys).to include("witness_password")
      expect(prescription.reload.on_hand).to eq(0)

      submit("received", 30, step_up_password: MarSpecHelpers::MAR_PASSWORD, **witnessed)
      expect(prescription.reload.on_hand).to eq(30)
    end
  end
end
