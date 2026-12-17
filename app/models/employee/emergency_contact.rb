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
class Employee::EmergencyContact < ApplicationRecord
  self.table_name = "employee_emergency_contacts"

  include Personable

  belongs_to :employee, class_name: "Employee", inverse_of: :emergency_contacts

  validates :priority, numericality: { only_integer: true, greater_than: 0 }

  scope :includes_associated, -> { includes(person: { contact: [:phones, :emails, :addresses] }) }
end
