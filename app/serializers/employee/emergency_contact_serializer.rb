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
class Employee::EmergencyContactSerializer < ApplicationSerializer
  object_as :emergency_contact, model: "Employee::EmergencyContact"

  attributes(
    :employee_id,
    :relationship,
    :priority,
    :notes,
  )

  type :string, optional: false
  delegate :name, to: :@object
end
