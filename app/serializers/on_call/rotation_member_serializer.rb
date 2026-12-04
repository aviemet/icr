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
class OnCall::RotationMemberSerializer < BaseSerializer
  attributes(
    id: { type: :string },
    employee_id: { type: :string },
    position: { type: :integer },
  )

  type :string
  def employee_name
    @object.employee&.person&.name
  end

  type :string, optional: true
  def employee_color
    @object.employee&.color
  end
end
