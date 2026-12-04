# == Schema Information
#
# Table name: on_call_overrides
#
#  id          :uuid             not null, primary key
#  ends_at     :datetime         not null
#  reason      :text
#  starts_at   :datetime         not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  employee_id :uuid             not null
#
# Indexes
#
#  index_on_call_overrides_on_employee_id  (employee_id)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#
class OnCall::OverrideSerializer < BaseSerializer
  attributes(
    id: { type: :string },
    employee_id: { type: :string },
    reason: { type: :string, optional: true },
  )

  type :string
  def employee_name
    @object.employee&.person&.name
  end

  type :string
  def starts_at
    @object.starts_at&.iso8601
  end

  type :string
  def ends_at
    @object.ends_at&.iso8601
  end
end
