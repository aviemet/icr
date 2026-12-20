require "rails_helper"

RSpec.describe Mar::EnsureDoses do
  let(:zone) { ActiveSupport::TimeZone["America/Los_Angeles"] }
  let(:client) { create(:client) }

  def ensure_for(prescription)
    described_class.call(prescriptions: Prescription.where(id: prescription.id))
  end

  def due_times(prescription)
    prescription.mar_doses.reload.ordered.map { |dose| dose.due_at.in_time_zone(zone) }
  end

  it "keeps agency wall-clock due times across the spring DST change" do
    travel_to(zone.local(2026, 3, 7, 0, 30)) do
      prescription = scheduled_prescription(client:, times: ["08:00"], starts_on: Date.new(2026, 3, 1))
      ensure_for(prescription)

      due = due_times(prescription)
      expect(due.map { |time| [time.to_date.iso8601, time.strftime("%H:%M")] }).to eq([
        ["2026-03-07", "08:00"],
        ["2026-03-08", "08:00"],
        ["2026-03-09", "08:00"],
        ["2026-03-10", "08:00"],
      ])
      expect(due.map { |time| time.utc.hour }).to eq([16, 15, 15, 15])
    end
  end

  it "creates doses only on the scheduled days of the week" do
    travel_to(zone.local(2026, 12, 6, 0, 30)) do
      prescription = scheduled_prescription(client:, times: ["09:00"])
      prescription.mar_schedules.first.update!(days_of_week: [1, 3])
      ensure_for(prescription)

      expect(due_times(prescription).map(&:wday)).to all(satisfy { |wday| [1, 3].include?(wday) })
      expect(due_times(prescription).map(&:to_date)).to eq([Date.new(2026, 12, 7), Date.new(2026, 12, 9)])
    end
  end

  it "is idempotent" do
    travel_to(zone.local(2026, 12, 6, 0, 30)) do
      prescription = scheduled_prescription(client:, times: ["08:00", "20:00"])
      ensure_for(prescription)
      ids = prescription.mar_doses.reload.pluck(:id)

      ensure_for(prescription)

      expect(prescription.mar_doses.reload.pluck(:id)).to match_array(ids)
      expect(ids.size).to eq(8)
    end
  end

  it "switches to new times from the effective date while recorded doses keep their original schedule" do
    travel_to(zone.local(2026, 12, 6, 9, 0)) do
      prescription = scheduled_prescription(client:, times: ["08:00"])
      ensure_for(prescription)
      todays_dose = prescription.mar_doses.find_by!(due_at: zone.local(2026, 12, 6, 8, 0))
      todays_dose.update!(status: :given, resolved_at: Time.current)
      original_schedule = todays_dose.schedule

      Mar::UpdateSchedule.call(prescription:, attributes: { times_of_day: ["10:00"] }, effective_on: Date.new(2026, 12, 8))

      expect(original_schedule.reload.ends_on).to eq(Date.new(2026, 12, 7))
      expect(todays_dose.reload.schedule_id).to eq(original_schedule.id)
      clocks_by_day = due_times(prescription).group_by(&:to_date).transform_values { |times| times.map { |time| time.strftime("%H:%M") } }
      expect(clocks_by_day).to eq(
        Date.new(2026, 12, 6) => ["08:00"],
        Date.new(2026, 12, 7) => ["08:00"],
        Date.new(2026, 12, 8) => ["10:00"],
        Date.new(2026, 12, 9) => ["10:00"],
      )
    end
  end

  it "removes only future pending doses when an order is discontinued" do
    travel_to(zone.local(2026, 12, 6, 12, 0)) do
      prescription = scheduled_prescription(client:, times: ["08:00", "11:30", "20:00"])
      given = create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: zone.local(2026, 12, 6, 8, 0))
      ensure_for(prescription)
      open_dose = prescription.mar_doses.find_by!(due_at: zone.local(2026, 12, 6, 11, 30))
      create(:mar_administration, prescription:, dose: given, occurred_at: given.due_at)
      given.update!(status: :given, resolved_at: Time.current)

      prescription.update!(discontinued_at: Time.current, discontinued_reason: "Stopped by prescriber", ends_at: Date.new(2026, 12, 6))
      ensure_for(prescription)

      remaining = prescription.mar_doses.reload
      expect(remaining).to contain_exactly(given, open_dose)
    end
  end
end
