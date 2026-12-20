require "rails_helper"

RSpec.describe Reports::Resources::MedicationsBase do
  let(:zone) { ActiveSupport::TimeZone["America/Los_Angeles"] }
  let(:day) { zone.today - 2 }
  let(:client) { create(:client) }
  let(:hidden_client) { create(:client) }
  let(:attendant) { mar_staff }
  let(:reviewer) do
    job_title = create(:job_title)
    job_title.add_role(:review, Mar::Administration)
    employee = create(:employee, :employed, employment_job_title: job_title)
    manage!(employee, client)
    create(:user, person: employee.person)
  end
  let(:filters) { { "date_range" => { "start" => (day - 1).iso8601, "end" => (day + 1).iso8601 } } }
  let(:medication_resources) do
    [
      Reports::Resources::MedicationAdministrationLog,
      Reports::Resources::MissedAndLateDoses,
      Reports::Resources::PrnUsage,
      Reports::Resources::CountDiscrepancies,
      Reports::Resources::MedicationOnTimeRate,
      Reports::Resources::MedicationNotifications,
    ]
  end

  def at(hour, minute = 0)
    zone.local(day.year, day.month, day.day, hour, minute)
  end

  def dose_for(prescription, hour, **attributes)
    create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: at(hour), **attributes)
  end

  def rows(resource, user)
    resource.records(user, resource.cast_filters(filters)).map { |record| resource.row_values(record, resource.column_keys) }
  end

  before { Flipper.enable(:medication_administration) }

  it "registers every medication report as a PHI report in the medications category" do
    medication_resources.each do |resource|
      expect(Reports::Catalog.resource(resource.key)).to eq(resource)
      expect(resource).to have_attributes(category: "medications", phi?: true)
    end
    %w[mar_monthly controlled_ledger].each do |key|
      expect(Reports::Custom::Registry.generator(key)).to have_attributes(category: "medications", phi?: true)
    end
  end

  it "runs only for staff who oversee medications while the feature is on" do
    expect(medication_resources.map { |resource| resource.authorized?(reviewer) }).to all(be(true))
    expect(medication_resources.map { |resource| resource.authorized?(attendant.first) }).to all(be(false))

    Flipper.disable(:medication_administration)
    expect(medication_resources.map { |resource| resource.authorized?(reviewer) }).to all(be(false))
  end

  it "limits rows to clients the runner can see" do
    [client, hidden_client].each do |record_client|
      create(:mar_administration, prescription: scheduled_prescription(client: record_client), occurred_at: at(9))
    end

    client_names = rows(Reports::Resources::MedicationAdministrationLog, reviewer).pluck(1)
    expect(client_names).to eq([client.name])
  end

  it "classifies missed, late, and not-given doses and skips on-time doses" do
    prescription = scheduled_prescription(client:, times: %w[06:00 08:00 12:00 18:00])
    dose_for(prescription, 6, status: :missed)
    late = dose_for(prescription, 8, status: :given)
    create(:mar_administration, prescription:, dose: late, occurred_at: at(10), reason: "Asleep")
    on_time = dose_for(prescription, 12, status: :given)
    create(:mar_administration, prescription:, dose: on_time, occurred_at: at(12, 5))
    refused = dose_for(prescription, 18, status: :refused)
    create(:mar_administration, prescription:, dose: refused, outcome: "refused", reason: "Declined", occurred_at: at(18))

    resource = Reports::Resources::MissedAndLateDoses
    exception_index = resource.column_keys.index("exception")
    late_index = resource.column_keys.index("minutes_late")
    result = rows(resource, reviewer)

    expect(result.pluck(exception_index)).to eq(["Missed", "Given late", "Not given"])
    expect(result[1][late_index]).to eq(60)
  end

  it "rates on-time administration per employee from effective scheduled records" do
    prescription = scheduled_prescription(client:, times: %w[08:00 12:00])
    employee = attendant.last
    on_time = dose_for(prescription, 8, status: :given)
    create(:mar_administration, prescription:, dose: on_time, administered_by: employee, occurred_at: at(8, 5))
    late = dose_for(prescription, 12, status: :given)
    create(:mar_administration, prescription:, dose: late, administered_by: employee, occurred_at: at(14), reason: "Late")
    create(
      :mar_administration, prescription:, dose: late, administered_by: employee, occurred_at: at(12, 1),
                           voided_at: at(12, 2), void_reason: "Wrong time",
    )

    resource = Reports::Resources::MedicationOnTimeRate
    row = resource.column_keys.zip(rows(resource, reviewer).sole).to_h

    expect(row).to include("scheduled" => 2, "on_time" => 1, "late" => 1, "on_time_rate" => 50.0, "voided" => 1)
  end
end
