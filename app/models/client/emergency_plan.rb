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
class Client::EmergencyPlan < ApplicationRecord
  self.table_name = "client_emergency_plans"

  CONTACT_SLOTS = %i[
    emergency_contact_1
    emergency_contact_2
    evacuation_contact_1
    evacuation_contact_2
  ].freeze

  ENCRYPTED_TEXT_FIELDS = %i[
    adaptive_equipment_needs
    adaptive_equipment_portable_explain
    appliances_explain
    personal_care_needs
    physical_mental_health_info
    directions_to_home
    designated_meeting_place
    fire_extinguisher_location
    fire_extinguisher_tested_by
    home_log_location
    first_aid_supplies_location
    other_pertinent_info
    other_evacuation_info
    regional_center_contact_name
    regional_center_contact_phone
    household_safety_explain
  ].freeze

  ENCRYPTED_TEXT_FIELDS.each { |field| encrypts field }

  belongs_to :client
  belongs_to :emergency_contact_1, class_name: "Client::SupportContact", optional: true
  belongs_to :emergency_contact_2, class_name: "Client::SupportContact", optional: true
  belongs_to :evacuation_contact_1, class_name: "Client::SupportContact", optional: true
  belongs_to :evacuation_contact_2, class_name: "Client::SupportContact", optional: true
  belongs_to :physician, class_name: "Doctor", optional: true
  belongs_to :agency_contact_employee, class_name: "Employee", optional: true

  has_many :responses,
    class_name: "Client::EmergencyPlanResponse",
    dependent: :destroy,
    inverse_of: :emergency_plan

  accepts_nested_attributes_for :responses, allow_destroy: true, reject_if: :reject_blank_response?

  validates :client_id, uniqueness: true
  validates :annual_review_month,
    numericality: { only_integer: true, greater_than_or_equal_to: 1, less_than_or_equal_to: 12 },
    allow_nil: true

  before_validation :normalize_blank_references
  before_validation :normalize_review_months
  validate :quarterly_review_months_valid
  validate :support_contacts_belong_to_client
  validate :contact_slots_are_distinct
  validate :physician_linked_to_client

  def self.includes_graph
    [
      :emergency_contact_1,
      :emergency_contact_2,
      :evacuation_contact_1,
      :evacuation_contact_2,
      :physician,
      :agency_contact_employee,
      :responses,
    ]
  end

  private

  def normalize_blank_references
    CONTACT_SLOTS.each do |slot|
      id_attribute = "#{slot}_id"
      public_send("#{id_attribute}=", nil) if public_send(id_attribute).blank?
    end
    self.physician_id = nil if physician_id.blank?
    self.agency_contact_employee_id = nil if agency_contact_employee_id.blank?
  end

  def normalize_review_months
    self.quarterly_review_months = Array(quarterly_review_months).filter_map { |month|
      next if month.blank?

      month.to_i
    }
  end

  def quarterly_review_months_valid
    months = Array(quarterly_review_months)
    if months.any? { |month| month < 1 || month > 12 }
      errors.add(:quarterly_review_months, :invalid)
    end
    errors.add(:quarterly_review_months, :taken) if months.uniq.length != months.length
  end

  def support_contacts_belong_to_client
    CONTACT_SLOTS.each do |slot|
      contact = public_send(slot)
      next if contact.blank?
      next if contact.client_id == client_id

      errors.add(:"#{slot}_id", :invalid)
    end
  end

  def contact_slots_are_distinct
    if emergency_contact_1_id.present? && emergency_contact_1_id == emergency_contact_2_id
      errors.add(:emergency_contact_2_id, :taken)
    end
    if evacuation_contact_1_id.present? && evacuation_contact_1_id == evacuation_contact_2_id
      errors.add(:evacuation_contact_2_id, :taken)
    end
  end

  def physician_linked_to_client
    return if physician_id.blank? || client.blank?
    return if client.doctors_clients.exists?(doctor_id: physician_id)

    errors.add(:physician_id, :invalid)
  end

  def reject_blank_response?(attributes)
    attributes["id"].blank? &&
      attributes["description"].blank? &&
      attributes["label"].blank? &&
      attributes[:description].blank? &&
      attributes[:label].blank?
  end
end
