require "rails_helper"

RSpec.describe Mar::MonthBoard do
  let(:zone) { ActiveSupport::TimeZone["America/Los_Angeles"] }
  let(:client) { create(:client) }

  it "places every loaded dose in exactly one row cell and references only loaded doses" do
    morning = scheduled_prescription(client:, times: ["08:00", "20:00"], starts_on: Date.new(2026, 10, 1))
    evening = scheduled_prescription(client:, times: ["21:30"], starts_on: Date.new(2026, 10, 1))
    [[morning, [8, 20]], [evening, [21]]].each do |prescription, hours|
      (1..3).each do |offset|
        hours.each do |hour|
          minute = hour == 21 ? 30 : 0
          create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: zone.local(2026, 11, offset, hour, minute))
        end
      end
    end
    create(:mar_dose, schedule: morning.mar_schedules.first, due_at: zone.local(2026, 12, 1, 8, 0))
    create(:mar_administration, prescription: prn_prescription(client:), occurred_at: zone.local(2026, 11, 2, 14, 0))

    payload = described_class.new(client:, month: Date.new(2026, 11, 1)).payload

    dose_ids = payload[:doses].pluck(:id)
    cell_ids = payload[:rows].flat_map { |row| row[:cells].values }
    expect(cell_ids).to match_array(dose_ids)
    expect(cell_ids.uniq.size).to eq(cell_ids.size)
    expect(payload[:rows].map { |row| [row[:prescription_id], row[:clock]] })
      .to contain_exactly([morning.id, "08:00"], [morning.id, "20:00"], [evening.id, "21:30"])

    prescription_ids = payload[:prescriptions].pluck(:id)
    referenced = payload[:rows].pluck(:prescription_id) + payload[:prn_administrations].pluck(:prescription_id)
    expect(prescription_ids).to match_array(referenced.uniq)
    expect(payload[:rows].flat_map { |row| row[:cells].keys }).to all(start_with("2026-11-"))
  end
end
