# == Schema Information
#
# Table name: incident_reports
#
#  id                              :uuid             not null, primary key
#  agency_notified_at              :datetime
#  aps_contact_name                :text
#  aps_contacted                   :boolean          default(FALSE), not null
#  aps_contacted_on                :date
#  case_manager_name               :text
#  ccl_contact_name                :text
#  ccl_contacted                   :boolean          default(FALSE), not null
#  ccl_contacted_on                :date
#  client_address                  :text
#  client_dob                      :text
#  client_name                     :text
#  client_sex                      :string
#  client_uci                      :text
#  cps_contact_name                :text
#  cps_contacted                   :boolean          default(FALSE), not null
#  cps_contacted_on                :date
#  crime_type_other                :text
#  description                     :text
#  dhs_contact_name                :text
#  dhs_contacted                   :boolean          default(FALSE), not null
#  dhs_contacted_on                :date
#  hospital_name                   :text
#  hospital_type_other             :text
#  immediate_action                :text
#  incident_date_certainty         :string
#  incident_time_certainty         :string
#  incident_type_other             :text
#  incident_types                  :string           default([]), not null, is an Array
#  individual_priority             :text
#  last_fall_on                    :date
#  location                        :text
#  location_kind                   :string
#  ltco_contact_name               :text
#  ltco_contacted                  :boolean          default(FALSE), not null
#  ltco_contacted_on               :date
#  medical_treatment               :text
#  occurred_at                     :datetime
#  optional_comments               :text
#  other_agency_contact_name       :text
#  other_agency_contacted          :boolean          default(FALSE), not null
#  other_agency_contacted_on       :date
#  other_agency_label              :text
#  other_custodian_address         :text
#  other_custodian_city_zip        :text
#  other_custodian_name            :text
#  other_custodian_phone           :text
#  other_type_specify              :text
#  parent_guardian_contact_name    :text
#  parent_guardian_contacted       :boolean          default(FALSE), not null
#  parent_guardian_contacted_on    :date
#  perpetrator_relationship        :string
#  police_badge                    :text
#  police_contact_name             :text
#  police_contacted                :boolean          default(FALSE), not null
#  police_contacted_on             :date
#  prevention_plan                 :text
#  regional_center_notified_person :text
#  report_date                     :date
#  reported_at                     :datetime
#  reporting_person_name           :text
#  reporting_person_phone          :text
#  signature_text                  :text
#  signed_on                       :date
#  treating_physician              :text
#  witnesses                       :text
#  created_at                      :datetime         not null
#  updated_at                      :datetime         not null
#  category_id                     :uuid             not null
#  client_id                       :uuid             not null
#  doctor_id                       :uuid
#  regional_center_id              :uuid
#  reported_by_id                  :uuid             not null
#  reported_to_id                  :uuid             not null
#
# Indexes
#
#  index_incident_reports_on_category_id         (category_id)
#  index_incident_reports_on_client_id           (client_id)
#  index_incident_reports_on_doctor_id           (doctor_id)
#  index_incident_reports_on_regional_center_id  (regional_center_id)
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
end
