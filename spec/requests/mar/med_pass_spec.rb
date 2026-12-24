require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/med_pass" do
  include_context "with frozen time"

  let(:attendant) { mar_staff }
  let(:off_shift_client) { create(:client, person: create(:person, first_name: "Aaron", last_name: "Able")) }
  let(:on_shift_client) { create(:client, person: create(:person, first_name: "Zoe", last_name: "Zed")) }

  before do
    Flipper.enable(:medication_administration)
    attend!(attendant.last, off_shift_client)
    create_shift_event(employee: attendant.last, client: on_shift_client, starts_at: 1.hour.ago, ends_at: 2.hours.from_now)
    sign_in attendant.first
  end

  def med_pass
    inertia.props.deep_symbolize_keys.fetch(:med_pass)
  end

  it "opens on the client whose shift is in progress" do
    get med_pass_url

    expect(med_pass.fetch(:clients).pluck(:id)).to eq([on_shift_client.id, off_shift_client.id])
    expect(med_pass.dig(:client, :id)).to eq(on_shift_client.id)
  end

  it "ships the prescription behind every dose, including one discontinued after its dose came due" do
    active = scheduled_prescription(client: on_shift_client)
    discontinued = scheduled_prescription(client: on_shift_client)
    doses = [active, discontinued].map { |prescription|
      create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: 1.hour.ago)
    }
    discontinued.update_columns(discontinued_at: 30.minutes.ago, ends_at: Date.yesterday) # rubocop:disable Rails/SkipsModelValidations

    get med_pass_url(client: on_shift_client.slug)

    expect(med_pass.fetch(:doses).pluck(:id)).to match_array(doses.map(&:id))
    expect(med_pass.fetch(:prescriptions).pluck(:id)).to include(*med_pass.fetch(:doses).pluck(:prescription_id))
  end

  it "ignores a requested client the attendant does not support" do
    stranger = create(:client)

    get med_pass_url(client: stranger.slug)

    expect(med_pass.fetch(:clients).pluck(:id)).not_to include(stranger.id)
    expect(med_pass.dig(:client, :id)).to eq(on_shift_client.id)
  end

  it "opens any client for a title that sees the whole agency" do
    client = create(:client)
    sign_in mar_staff(title: "Facilitator").first

    get med_pass_url(client: client.slug)

    expect(med_pass.dig(:client, :id)).to eq(client.id)
  end
end
