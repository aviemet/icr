# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Catalog do
  include_context "with frozen time"

  let(:admin) { create(:user, :admin) }
  let(:client) { create(:client) }
  let(:employee) { create(:employee, :employed) }
  let(:this_month) { { "date_range" => "current_month" } }

  def rows_for(key, filters = {})
    resource = described_class.fetch!(key)
    resource.records(admin, resource.cast_filters(filters)).map { |record|
      resource.column_keys.zip(resource.row_values(record, resource.column_keys)).to_h
    }
  end

  described_class.resource_keys.each do |key|
    it "runs #{key} with its default filters" do
      create(:pay_period, starts_at: 1.week.ago.beginning_of_day)

      expect { rows_for(key) }.not_to raise_error
    end
  end

  it "fills an active medication row" do
    scheduled_prescription(client:, times: ["08:00", "20:00"])

    expect(rows_for("active_medications").sole).to include(
      "client_name" => client.name, "dose" => "10 mg", "scheduled_times" => "8:00 AM, 8:00 PM", "prn" => false,
    )
  end

  it "flags an as-needed dose whose follow-up is overdue" do
    create(:mar_administration, prescription: prn_prescription(client:), prn_reason: "Headache", prn_follow_up_due_at: 1.hour.ago)

    expect(rows_for("prn_usage", this_month).sole).to include("reason" => "Headache", "follow_up_late" => true)
  end

  it "reports count discrepancies and drops resolved ones on request" do
    count = create(:mar_count, client:)
    create(:mar_count_line, count:, counted: 8, explanation: "Dropped")
    create(:mar_count_line, count:, counted: 9, explanation: "Spilled", resolved_at: Time.current, resolution: "Wasted")
    create(:mar_count_line, count:)

    expect(rows_for("count_discrepancies", this_month).pluck("difference")).to contain_exactly(-2.0, -1.0)
    expect(rows_for("count_discrepancies", this_month.merge("open_only" => true)).pluck("difference")).to eq([-2.0])
  end

  it "measures how long a medication alert waited for acknowledgement" do
    dose = create(:mar_dose, schedule: scheduled_prescription(client:).mar_schedules.first)
    create(:notification, user: admin, subject: dose, created_at: 30.minutes.ago, acknowledged_at: Time.current)

    expect(rows_for("medication_notifications", this_month).sole).to include("kind" => "Dose missed", "minutes_to_acknowledge" => 30)
  end

  it "counts hospital stays in agency days" do
    create(:client_hospital_visit, client:, admitted_at: 3.days.ago.change(hour: 23), discharged_at: 1.day.ago.change(hour: 1))
    create(:client_hospital_visit, client:, admitted_at: 1.hour.ago)

    expect(rows_for("hospitalizations").pluck("length_of_stay")).to eq([2, nil])
  end

  it "lists applicants by hiring state" do
    create(:employee)
    offered = create(:employee, :offered)

    rows = rows_for("applicant_pipeline", "hiring_state" => offered.reload.hiring_state)
    expect(rows.pluck("applicant_name")).to eq([offered.name])
  end

  it "lists only emergency contacts by default" do
    emergency = create(:client_support_contact, client:, is_emergency: true)
    create(:client_support_contact, client:, is_emergency: false)

    expect(rows_for("client_emergency_contacts").pluck("contact_name")).to eq([emergency.name])
    expect(rows_for("client_emergency_contacts", "emergency_only" => false).size).to eq(2)
  end

  it "names the items an employee is missing" do
    employee
    requirement = create(:requirement, name: "Safety")
    create(:requirement_item, requirement:, fulfillable: create(:training, name: "Lifting"))

    expect(rows_for("requirement_compliance").select { |row| row["employee_name"] == employee.name }.sole)
      .to include("requirement" => "Safety", "status" => "Unmet", "unmet_items" => "Lifting")
  end

  it "filters authentication events by type" do
    AuthenticationEvent.record!(user: admin, event: "step_up_success", request: nil, metadata: {})
    AuthenticationEvent.record!(user: admin, event: "step_up_failure", request: nil, metadata: {})

    expect(rows_for("authentication_log", "event" => "step_up_failure").pluck("event")).to eq(["Step up failure"])
  end

  describe Reports::Resources::ActiveMedications do
    it "leaves out discontinued orders and clients outside the runner's scope" do
      visible = scheduled_prescription(client:)
      scheduled_prescription(client:).update_columns(discontinued_at: 1.day.ago) # rubocop:disable Rails/SkipsModelValidations
      hidden = scheduled_prescription(client: create(:client))
      attendant = mar_staff
      attend!(attendant.last, client)
      filters = described_class.cast_filters({})

      expect(described_class.records(admin, filters)).to contain_exactly(visible, hidden)
      expect(described_class.records(attendant.first, filters)).to eq([visible])
    end
  end

  describe Reports::Resources::TrainingCompletion do
    it "puts each assignment under exactly one status" do
      training = create(:training)
      assignments = {
        "completed" => create(:employees_training, :completed, employee: employee, training: training),
        "overdue" => create(:employees_training, :overdue, employee: employee),
        "assigned" => create(:employees_training, :due_soon, employee: employee),
      }
      records = ->(filters) { described_class.records(admin, described_class.cast_filters(filters)) }

      assignments.each { |status, assignment| expect(records.call("status" => status)).to eq([assignment]) }
      expect(records.call("training_id" => training.id)).to eq([assignments["completed"]])
      expect(records.call({})).to match_array(assignments.values)
    end
  end
end
