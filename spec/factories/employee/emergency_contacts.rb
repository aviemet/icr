# frozen_string_literal: true

# == Schema Information
#
# Table name: employee_emergency_contacts
#
#  id           :uuid             not null, primary key
#  notes        :text
#  priority     :integer          default(1), not null
#  relationship :string
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  employee_id  :uuid             not null
#  person_id    :uuid             not null
#
# Indexes
#
#  index_employee_emergency_contacts_on_employee_id  (employee_id)
#  index_employee_emergency_contacts_on_person_id    (person_id)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (person_id => people.id)
#
FactoryBot.define do
  factory :employee_emergency_contact, class: "Employee::EmergencyContact" do
    employee
    person factory: %i[person_with_contacts]
    relationship { "Spouse" }
    priority { 1 }
    notes { "Emergency contact" }
  end
end
