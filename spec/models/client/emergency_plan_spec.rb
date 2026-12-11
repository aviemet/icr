# frozen_string_literal: true

require "rails_helper"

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
RSpec.describe Client::EmergencyPlan do
  it "rejects a support contact that belongs to another client" do
    client = create(:client)
    foreign_contact = create(:client_support_contact)
    plan = build(:client_emergency_plan, client: client, emergency_contact_1: foreign_contact)

    expect(plan).not_to be_valid
    expect(plan.errors[:emergency_contact_1_id]).to be_present
  end

  it "rejects the same support contact in both emergency slots" do
    client = create(:client)
    contact = create(:client_support_contact, client: client)
    plan = build(
      :client_emergency_plan,
      client: client,
      emergency_contact_1: contact,
      emergency_contact_2: contact,
    )

    expect(plan).not_to be_valid
    expect(plan.errors[:emergency_contact_2_id]).to be_present
  end

  it "rejects the same support contact in both evacuation slots" do
    client = create(:client)
    contact = create(:client_support_contact, client: client)
    plan = build(
      :client_emergency_plan,
      client: client,
      evacuation_contact_1: contact,
      evacuation_contact_2: contact,
    )

    expect(plan).not_to be_valid
    expect(plan.errors[:evacuation_contact_2_id]).to be_present
  end

  it "rejects a physician who is not linked to the client" do
    client = create(:client)
    doctor = create(:doctor)
    plan = build(:client_emergency_plan, client: client, physician: doctor)

    expect(plan).not_to be_valid
    expect(plan.errors[:physician_id]).to be_present
  end

  it "accepts a physician linked to the client" do
    client = create(:client)
    doctor = create(:doctor)
    create(:doctors_client, client: client, doctor: doctor)
    plan = build(:client_emergency_plan, client: client, physician: doctor)

    expect(plan).to be_valid
  end

  it "rejects review months outside 1 through 12" do
    plan = build(:client_emergency_plan, annual_review_month: 13, quarterly_review_months: [0, 4])

    expect(plan).not_to be_valid
    expect(plan.errors[:annual_review_month]).to be_present
    expect(plan.errors[:quarterly_review_months]).to be_present
  end

  it "rejects duplicate quarterly review months" do
    plan = build(:client_emergency_plan, quarterly_review_months: [4, 4])

    expect(plan).not_to be_valid
    expect(plan.errors[:quarterly_review_months]).to be_present
  end

  it "rejects a second named response of the same kind" do
    plan = create(:client_emergency_plan)
    create(:client_emergency_plan_response, emergency_plan: plan, kind: :fire)
    duplicate = build(:client_emergency_plan_response, emergency_plan: plan, kind: :fire)

    expect(duplicate).not_to be_valid
    expect(duplicate.errors[:kind]).to be_present
  end

  it "requires a label on an other response" do
    response = build(:client_emergency_plan_response, :other, label: "")

    expect(response).not_to be_valid
    expect(response.errors[:label]).to be_present
  end
end
