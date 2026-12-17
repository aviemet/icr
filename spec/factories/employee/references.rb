# == Schema Information
#
# Table name: employee_references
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
#  index_employee_references_on_employee_id  (employee_id)
#  index_employee_references_on_person_id    (person_id)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (person_id => people.id)
#
FactoryBot.define do
  factory :employee_reference, class: "Employee::Reference" do
    employee
    person factory: %i[person_with_contacts]
    relationship { "Former supervisor" }
    priority { 1 }
    notes { "Professional reference" }
  end
end
