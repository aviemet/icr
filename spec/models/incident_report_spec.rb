# == Schema Information
#
# Table name: incident_reports
#
#  id                 :uuid             not null, primary key
#  agency_notified_at :datetime
#  description        :text
#  finalized_at       :datetime
#  fir_details        :text
#  incident_types     :string           default([]), not null, is an Array
#  location           :text
#  occurred_at        :datetime
#  report_type        :string           default("sir"), not null
#  reported_at        :datetime
#  sir_answers        :text
#  sir_form_code      :string
#  sir_form_revision  :string
#  sir_form_snapshot  :text
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  category_id        :uuid             not null
#  client_id          :uuid             not null
#  doctor_id          :uuid
#  regional_center_id :uuid
#  reported_by_id     :uuid             not null
#  reported_to_id     :uuid             not null
#
# Indexes
#
#  index_incident_reports_on_category_id         (category_id)
#  index_incident_reports_on_client_id           (client_id)
#  index_incident_reports_on_doctor_id           (doctor_id)
#  index_incident_reports_on_regional_center_id  (regional_center_id)
#  index_incident_reports_on_report_type         (report_type)
#  index_incident_reports_on_reported_by_id      (reported_by_id)
#  index_incident_reports_on_reported_to_id      (reported_to_id)
#
# Foreign Keys
#
#  fk_rails_...  (category_id => categories.id)
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (doctor_id => doctors.id)
#  fk_rails_...  (regional_center_id => regional_centers.id)
#  fk_rails_...  (reported_by_id => people.id)
#  fk_rails_...  (reported_to_id => people.id)
#
require "rails_helper"

RSpec.describe IncidentReport do
  describe "Validations" do
    it "is valid with valid attributes" do
      expect(build(:incident_report)).to be_valid
    end

    it "is invalid with missing attributes" do
      %i().each do |attr|
        expect(build(:incident_report, attr => nil)).not_to be_valid
      end
    end
  end

  describe "Associations" do
    it{ is_expected.to belong_to(:doctor).optional }
    it{ is_expected.to have_many(:hospital_visits).class_name("Client::HospitalVisit") }
  end

  it "aligns category_id with the parent category for saved incident types" do
    report = create(:incident_report, incident_types: ["injury_fracture"])
    expected = Category.type("IncidentReport").find_by!(name: "Serious Injury/Accident", parent_id: nil)

    expect(report.category_id).to eq(expected.id)

    report.update!(incident_types: ["missing_person"])
    absence = Category.type("IncidentReport").find_by!(name: "Unauthorized Absence", parent_id: nil)
    expect(report.category_id).to eq(absence.id)
  end

  it "stamps the current form revision and snapshot on create" do
    report = create(:incident_report, client_name: "Jordan Hale")

    expect(report.sir_form_code).to eq("rceb")
    expect(report.sir_form_revision).to eq("3.19.26")
    expect(report.sir_form_snapshot.fetch("revision")).to eq("3.19.26")
    expect(report.client_name).to eq("Jordan Hale")
    expect(report.sir_answers.fetch("client_name")).to eq("Jordan Hale")
  end

  it "rejects unknown incident types and answer keys for the stamped revision" do
    report = build(:incident_report, incident_types: ["not_a_catalog_type"])
    expect(report).not_to be_valid
    expect(report.errors[:incident_types]).to be_present

    report = build(:incident_report)
    report.sir_answers = report.sir_answers_hash.merge("not_a_field" => "x")
    expect(report).not_to be_valid
    expect(report.errors[:sir_answers]).to be_present
  end

  it "keeps labels and answers on the frozen snapshot after the live catalog changes" do
    report = create(:incident_report, incident_types: ["abuse_physical"], client_sex: "female")
    original_label = report.sir_form.type_label("abuse_physical")
    mutated = report.sir_form_snapshot.deep_dup
    mutated["revision"] = "9.9.9"
    mutated["type_groups"].first["options"].first["label"] = "Changed label"
    allow(IncidentReports::SirForm).to receive(:current).and_return(IncidentReports::SirForm.from_snapshot(mutated))

    expect(report.reload.sir_form.revision).to eq("3.19.26")
    expect(report.sir_form.type_label("abuse_physical")).to eq(original_label)
    expect(IncidentReports::SirExportPayload.call(report)[:client_sex]).to eq("female")
  end

  describe "#finalize!" do
    it "stamps finalized_at" do
      report = create(:incident_report)
      user = create(:user, :admin)

      expect { report.finalize!(user) }.to change { report.reload.finalized_at }.from(nil)
      expect(report).to be_finalized
    end

    it "raises when already finalized" do
      report = create(:incident_report, finalized_at: Time.current)
      user = create(:user, :admin)

      expect { report.finalize!(user) }.to raise_error(ActiveRecord::RecordInvalid)
      expect(report.errors[:base]).to include(I18n.t("incident_reports.already_finalized"))
    end

    it "blocks attribute updates after finalize" do
      report = create(:incident_report)
      report.finalize!(create(:user, :admin))

      expect(report.update(location: "Somewhere else")).to be(false)
      expect(report.errors[:base]).to include(I18n.t("incident_reports.finalized_locked"))
      expect(report.reload.location).not_to eq("Somewhere else")
    end

    it "blocks destroy after finalize" do
      report = create(:incident_report)
      report.finalize!(create(:user, :admin))

      expect(report.destroy).to be(false)
      expect(report.errors[:base]).to include(I18n.t("incident_reports.finalized_locked"))
      expect(described_class.exists?(report.id)).to be(true)
    end
  end

  describe "FIR support and #escalate_to_sir!" do
    it "stores encrypted FIR details and validates select values" do
      report = create(
        :incident_report,
        report_type: "fir",
        fir_category: "medication_error",
        medication_name: "Lisinopril",
        med_error_type: "missed_dose",
        prescriber_notified: true,
        follow_up_required: true,
      )

      expect(report).to be_fir
      expect(report.fir_category).to eq("medication_error")
      expect(report.medication_name).to eq("Lisinopril")
      expect(report.med_error_type).to eq("missed_dose")
      expect(report.prescriber_notified).to be(true)
      expect(report.pharmacy_notified).to be(false)

      invalid = build(:incident_report, report_type: "fir", fir_category: "unknown_category")
      expect(invalid).not_to be_valid
      expect(invalid.errors[:fir_category]).to be_present
    end

    it "escalates an open FIR to SIR and stamps SIR form identity and defaults" do
      report = create(:incident_report, report_type: "fir", fir_category: "behavioral")
      user = create(:user, :admin)

      report.escalate_to_sir!(user)
      report.reload

      expect(report).to be_sir
      expect(report.sir_form_code).to eq("rceb")
      expect(report.sir_form_revision).to eq("3.19.26")
      expect(report.client_name).to eq(report.client.person.name)
    end

    it "raises when escalating an already-SIR or finalized FIR" do
      user = create(:user, :admin)
      sir = create(:incident_report, report_type: "sir")
      expect { sir.escalate_to_sir!(user) }.to raise_error(ActiveRecord::RecordInvalid)
      expect(sir.errors[:base]).to include(I18n.t("incident_reports.already_sir"))

      finalized_fir = create(:incident_report, report_type: "fir", finalized_at: Time.current)
      expect { finalized_fir.escalate_to_sir!(user) }.to raise_error(ActiveRecord::RecordInvalid)
      expect(finalized_fir.errors[:base]).to include(I18n.t("incident_reports.finalized_locked"))
    end
  end
end
