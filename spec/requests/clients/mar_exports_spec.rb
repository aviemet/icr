require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Client MAR exports" do
  let(:client) { create(:client) }

  before do
    Flipper.enable(:medication_administration)
    prescription = scheduled_prescription(client:, controlled_schedule: :ii, track_inventory: true)
    create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: 1.hour.ago)
  end

  it "downloads the monthly MAR and logs a MAR export access event" do
    user, = mar_staff(title: "Facilitator")
    sign_in user

    get mar_pdf_client_url(client, month: Time.current.strftime("%Y-%m"))

    expect(response.media_type).to eq("application/pdf")
    expect(response.body).to start_with("%PDF")
    expect(SensitiveAccessEvent.where(user:, action: "mar_export", record_type: "Client", record_id: client.id)).to exist
  end

  it "downloads the controlled ledger for the same audience" do
    user, = mar_staff(title: "Facilitator")
    sign_in user

    get controlled_ledger_pdf_client_url(client)

    expect(response.media_type).to eq("application/pdf")
    expect(SensitiveAccessEvent.where(user:, action: "mar_export", record_type: "Client", record_id: client.id).pick(:metadata)).to include("slug" => "client-controlled-ledger")
  end

  it "refuses staff outside the client's care team" do
    user, = mar_staff
    sign_in user

    get mar_pdf_client_url(client)

    expect(response.media_type).not_to eq("application/pdf")
    expect(SensitiveAccessEvent.where(action: "mar_export")).to be_empty
  end
end
