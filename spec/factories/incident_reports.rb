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
FactoryBot.define do
  factory :incident_report do
    occurred_at { 1.day.ago }
    reported_at { 1.day.ago }
    agency_notified_at { 1.day.ago }
    location { Faker::Address.city }

    transient do
      reported_by_employee { nil }
      reported_to_employee { nil }
    end

    after(:build) do |incident_report, evaluator|
      if evaluator.reported_by_employee
        incident_report.reported_by_id = evaluator.reported_by_employee.person_id
      elsif incident_report.reported_by_id.blank?
        reported_by_employee = create(:employee, :employed)
        incident_report.reported_by_id = reported_by_employee.person_id
      end

      if evaluator.reported_to_employee
        incident_report.reported_to_id = evaluator.reported_to_employee.person_id
      elsif incident_report.reported_to_id.blank?
        reported_to_employee = create(:employee, :employed)
        incident_report.reported_to_id = reported_to_employee.person_id
      end
    end

    client
    category factory: %i[category incident_report]
  end
end
