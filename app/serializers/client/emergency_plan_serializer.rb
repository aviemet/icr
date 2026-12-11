# == Schema Information
#
# Table name: client_emergency_plans
#
#  id                                  :uuid             not null, primary key
#  adaptive_equipment_needs            :text
#  adaptive_equipment_portable         :boolean
#  adaptive_equipment_portable_explain :text
#  ambulatory                          :boolean
#  annual_review_month                 :integer
#  appliances_explain                  :text
#  can_access_911                      :boolean
#  can_access_emergency_number         :boolean
#  can_hear_fire_alarm                 :boolean
#  can_provide_basic_first_aid         :boolean
#  can_use_appliances_safely           :boolean
#  designated_meeting_place            :text
#  directions_to_home                  :text
#  end_of_life_paperwork_on_file       :boolean
#  fire_extinguisher_location          :text
#  fire_extinguisher_tested_by         :text
#  first_aid_supplies_location         :text
#  home_log_location                   :text
#  household_safety_explain            :text
#  include_office_emergency_number     :boolean          default(TRUE), not null
#  other_evacuation_info               :text
#  other_pertinent_info                :text
#  personal_care_needs                 :text
#  physical_mental_health_info         :text
#  quarterly_review_months             :integer          default([]), not null, is an Array
#  regional_center_contact_name        :text
#  regional_center_contact_phone       :text
#  reviewed_on                         :date
#  verbal                              :boolean
#  created_at                          :datetime         not null
#  updated_at                          :datetime         not null
#  agency_contact_employee_id          :uuid
#  client_id                           :uuid             not null
#  emergency_contact_1_id              :uuid
#  emergency_contact_2_id              :uuid
#  evacuation_contact_1_id             :uuid
#  evacuation_contact_2_id             :uuid
#  physician_id                        :uuid
#
# Indexes
#
#  index_client_emergency_plans_on_agency_contact_employee_id  (agency_contact_employee_id)
#  index_client_emergency_plans_on_client_id                   (client_id) UNIQUE
#  index_client_emergency_plans_on_emergency_contact_1_id      (emergency_contact_1_id)
#  index_client_emergency_plans_on_emergency_contact_2_id      (emergency_contact_2_id)
#  index_client_emergency_plans_on_evacuation_contact_1_id     (evacuation_contact_1_id)
#  index_client_emergency_plans_on_evacuation_contact_2_id     (evacuation_contact_2_id)
#  index_client_emergency_plans_on_physician_id                (physician_id)
#
# Foreign Keys
#
#  fk_rails_...  (agency_contact_employee_id => employees.id) ON DELETE => nullify
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (emergency_contact_1_id => client_support_contacts.id) ON DELETE => nullify
#  fk_rails_...  (emergency_contact_2_id => client_support_contacts.id) ON DELETE => nullify
#  fk_rails_...  (evacuation_contact_1_id => client_support_contacts.id) ON DELETE => nullify
#  fk_rails_...  (evacuation_contact_2_id => client_support_contacts.id) ON DELETE => nullify
#  fk_rails_...  (physician_id => doctors.id) ON DELETE => nullify
#
class Client::EmergencyPlanSerializer < ApplicationSerializer
  object_as :emergency_plan, model: "Client::EmergencyPlan"

  attributes(
    :client_id,
    :annual_review_month,
    :quarterly_review_months,
    :reviewed_on,
    :ambulatory,
    :verbal,
    :can_provide_basic_first_aid,
    :can_hear_fire_alarm,
    :can_use_appliances_safely,
    :can_access_911,
    :can_access_emergency_number,
    :adaptive_equipment_portable,
    :end_of_life_paperwork_on_file,
    :include_office_emergency_number,
    :adaptive_equipment_needs,
    :adaptive_equipment_portable_explain,
    :appliances_explain,
    :personal_care_needs,
    :physical_mental_health_info,
    :directions_to_home,
    :designated_meeting_place,
    :fire_extinguisher_location,
    :fire_extinguisher_tested_by,
    :home_log_location,
    :first_aid_supplies_location,
    :other_pertinent_info,
    :other_evacuation_info,
    :regional_center_contact_name,
    :regional_center_contact_phone,
    :household_safety_explain,
    :emergency_contact_1_id,
    :emergency_contact_2_id,
    :evacuation_contact_1_id,
    :evacuation_contact_2_id,
    :physician_id,
    :agency_contact_employee_id,
  )
end
