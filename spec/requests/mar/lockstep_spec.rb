require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Medication administration screens" do
  include_context "with frozen time"

  let(:zone) { ActiveSupport::TimeZone["America/Los_Angeles"] }
  let(:facilitator) { mar_staff(title: "Facilitator") }
  let(:caseload_client) { create(:client) }
  let(:other_client) { create(:client) }

  before do
    Flipper.enable(:medication_administration)
    manage!(facilitator.last, caseload_client)
    [caseload_client, other_client].each do |client|
      prescription = scheduled_prescription(client:)
      create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: 3.hours.ago, window_ends_at: 2.hours.ago)
      create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: 5.hours.ago, window_ends_at: 4.hours.ago, status: :missed)
    end
    sign_in facilitator.first
  end

  def props
    inertia.props.deep_symbolize_keys
  end

  it "shows the same queue counts on the dashboard and the oversight page" do
    get root_url
    dashboard = props.fetch(:medications)

    get mar_oversight_url
    expect(props.fetch(:caseload_only)).to eq(dashboard.fetch(:caseload_only))
    expect(props.fetch(:counts)).to eq(dashboard.fetch(:counts))
    expect(dashboard.fetch(:caseload_only)).to be(true)
    expect(dashboard.fetch(:counts)).to include(overdue: 1, missed: 1)

    get mar_oversight_url(caseload: false)
    expect(props.fetch(:counts)).to include(overdue: 2, missed: 2)
  end

  it "ships MAR grid cells that reference only the doses in the same payload" do
    get client_url(caseload_client, tab: "medical", section: "mar")

    board = props.fetch(:mar_board)
    dose_ids = board.fetch(:doses).map { |dose| dose.fetch(:id) }
    cell_ids = board.fetch(:rows).flat_map { |row| row.fetch(:cells).values }
    expect(dose_ids).not_to be_empty
    expect(cell_ids).to match_array(dose_ids)
  end
end
