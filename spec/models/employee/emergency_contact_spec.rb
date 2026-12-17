require "rails_helper"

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
RSpec.describe Employee::EmergencyContact do
  subject(:emergency_contact) { build(:employee_emergency_contact) }

  it { is_expected.to validate_numericality_of(:priority).only_integer.is_greater_than(0) }

  it "persists with a free-text relationship" do
    emergency_contact.save!
    expect(emergency_contact.relationship).to eq("Spouse")
  end
end
