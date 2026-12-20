require "rails_helper"

RSpec.describe Mar::RecordAdministration do
  let(:zone) { ActiveSupport::TimeZone["America/Los_Angeles"] }
  let(:client) { create(:client) }
  let(:attendant) { mar_staff }
  let(:user) { attendant.first }
  let(:employee) { attendant.last }
  let(:day) { zone.today + 1 }

  def at(hour, minute = 0, offset_days: 0)
    date = day + offset_days
    zone.local(date.year, date.month, date.day, hour, minute)
  end

  before do
    Setting.mar_require_active_shift = false
    Setting.mar_requirement_ids = []
    Setting.mar_witness_controlled_administration = true
    attend!(employee, client)
  end

  def record(prescription:, dose: nil, step_up: stale_step_up(user), **params)
    described_class.call(
      user:, prescription:, dose:, step_up:, request: nil,
      params: { outcome: "given", attested: "1", reason: "Recorded off shift" }.merge(params),
    )
  end

  describe "scheduled doses" do
    let(:prescription) { scheduled_prescription(client:) }
    let(:dose) do
      create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: at(8))
    end

    it "resolves the dose and copies the order onto the record" do
      travel_to(at(8, 10)) do
        result = record(prescription:, dose:)

        expect(result).to be_success
        expect(dose.reload).to be_given
        expect(result.administration).to have_attributes(
          administration_mode: prescription.administration_mode,
          route: "oral",
          administered_by_id: employee.id,
        )
      end
    end

    it "rejects recording before the window opens" do
      travel_to(at(6, 30)) do
        result = record(prescription:, dose:)

        expect(result.errors).to include(:occurred_at)
        expect(dose.reload).to be_pending
      end
    end

    it "requires a reason after the window closes" do
      travel_to(at(10)) do
        expect(record(prescription:, dose:, reason: "").errors).to include(:reason)
        expect(record(prescription:, dose:, reason: "Client was asleep")).to be_success
      end
    end

    it "rejects a second effective record for the same dose" do
      travel_to(at(8, 10)) do
        record(prescription:, dose:)

        expect(record(prescription:, dose:).errors).to include(:base)
        expect(dose.administrations.count).to eq(1)
      end
    end
  end

  describe "as-needed doses" do
    let(:prescription) { prn_prescription(client:, prn_min_interval_minutes: 240, prn_max_doses_per_day: 2) }

    it "enforces the minimum interval and the daily maximum in the agency day" do
      travel_to(at(7)) do
        expect(record(prescription:, prn_reason: "Headache")).to be_success
      end
      travel_to(at(9)) do
        expect(record(prescription:, prn_reason: "Headache").errors).to include(:occurred_at)
      end
      travel_to(at(11, 30)) do
        expect(record(prescription:, prn_reason: "Headache")).to be_success
      end
      travel_to(at(18)) do
        expect(record(prescription:, prn_reason: "Headache").errors).to include(:base)
      end
      travel_to(at(6, offset_days: 1)) do
        expect(record(prescription:, prn_reason: "Headache")).to be_success
      end
    end

    it "requires the reason given" do
      travel_to(at(7)) do
        expect(record(prescription:, prn_reason: "").errors).to include(:prn_reason)
      end
    end
  end

  describe "controlled medications" do
    let(:prescription) { scheduled_prescription(client:, controlled_schedule: :ii, track_inventory: true) }
    let(:dose) do
      create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: at(8))
    end
    let(:witness) { mar_staff(title: "Facilitator").last }

    before do
      travel_to(at(7)) do
        Mar::Inventory.record!(prescription:, kind: :received, quantity: 10, performed_by: employee)
      end
    end

    it "requires step-up and a witness before debiting the count" do
      travel_to(at(8, 5)) do
        expect(record(prescription:, dose:).errors).to include(:step_up_password)
        expect(record(prescription:, dose:, step_up: fresh_step_up(user)).errors).to include(:witness_password)
        expect(prescription.reload.on_hand).to eq(10)

        result = record(
          prescription:, dose:, step_up: fresh_step_up(user),
          witness_id: witness.id, witness_password: MarSpecHelpers::MAR_PASSWORD,
        )

        expect(result).to be_success
        expect(result.administration.witness_id).to eq(witness.id)
        expect(prescription.reload.on_hand).to eq(9)
      end
    end

    it "voids with a reversing ledger entry, reopens the dose, and allows one replacement" do
      witness_params = { witness_id: witness.id, witness_password: MarSpecHelpers::MAR_PASSWORD }
      original = travel_to(at(8, 5)) {
        record(prescription:, dose:, step_up: fresh_step_up(user), **witness_params).administration
      }

      voided = travel_to(at(8, 10)) {
        Mar::VoidAdministration.call(
          user:, administration: original, step_up: fresh_step_up(user), request: nil,
          params: { void_reason: "Wrong client chart", **witness_params },
        )
      }

      expect(voided).to be_success
      expect(original.reload).to be_voided
      expect(dose.reload).to be_pending
      expect(prescription.reload.on_hand).to eq(10)
      expect(prescription.mar_inventory_entries.ledger_order.pluck(:kind)).to eq(%w[received administered void_reversal])

      travel_to(at(8, 15)) do
        replacement = record(prescription:, dose:, step_up: fresh_step_up(user), replaces_id: original.id, **witness_params)
        expect(replacement).to be_success
        expect(record(prescription:, dose:, step_up: fresh_step_up(user), replaces_id: original.id, **witness_params).errors)
          .to include(:base)
      end
    end
  end

  describe "append-only records" do
    let(:prescription) { scheduled_prescription(client:) }
    let(:administration) { create(:mar_administration, prescription:, administered_by: employee) }

    it "refuses edits outside the void fields and refuses deletion" do
      expect(administration.update(outcome: "refused", reason: "Changed")).to be(false)
      expect(administration.reload).to be_outcome_given
      expect(administration.destroy).to be(false)
      expect(Mar::Administration.exists?(administration.id)).to be(true)
    end

    it "freezes a record once voided" do
      administration.update!(voided_at: Time.current, void_reason: "Entered in error")

      expect(administration.update(void_reason: "Rewritten")).to be(false)
    end
  end

  describe "recording gate" do
    let(:prescription) { scheduled_prescription(client:) }
    let(:dose) do
      create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: at(8))
    end

    it "denies staff with no relationship to the client" do
      other_user, = mar_staff
      result = travel_to(at(8, 5)) {
        described_class.call(
          user: other_user, prescription:, dose:, step_up: stale_step_up(other_user), request: nil,
          params: { outcome: "given", attested: "1", reason: "x" },
        )
      }

      expect(result.errors[:base]).to eq(I18n.t("medications.gate.no_relationship"))
    end

    it "requires an active shift when the setting is on" do
      Setting.mar_require_active_shift = true

      result = travel_to(at(8, 5)) { record(prescription:, dose:) }

      expect(result.errors[:base]).to eq(I18n.t("medications.gate.no_active_shift"))
    end

    it "requires the configured qualifications" do
      requirement = create(:requirement, name: "Medication Training")
      create(:requirement_item, :credential, requirement:, credential_type: :drivers_license)
      Setting.mar_requirement_ids = [requirement.id]

      result = travel_to(at(8, 5)) { record(prescription:, dose:) }

      expect(result.errors[:base]).to eq(I18n.t("medications.gate.unqualified"))
    end
  end
end
