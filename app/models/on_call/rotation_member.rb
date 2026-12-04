# == Schema Information
#
# Table name: on_call_rotation_members
#
#  id          :uuid             not null, primary key
#  position    :integer          not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  employee_id :uuid             not null
#
# Indexes
#
#  index_on_call_rotation_members_on_employee_id  (employee_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id) ON DELETE => cascade
#
class OnCall::RotationMember < ApplicationRecord
  self.table_name = "on_call_rotation_members"

  belongs_to :employee, class_name: "Employee"

  validates :position, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :employee_id, uniqueness: true

  scope :ordered, -> { order(:position) }
end
