# == Schema Information
#
# Table name: on_call_periods
#
#  id          :uuid             not null, primary key
#  ends_at     :datetime         not null
#  phone       :string
#  source      :string           not null
#  starts_at   :datetime         not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  employee_id :uuid             not null
#  override_id :uuid
#
# Indexes
#
#  index_on_call_periods_on_employee_id                (employee_id)
#  index_on_call_periods_on_override_id                (override_id)
#  index_on_call_periods_on_source_and_span            (source,starts_at,ends_at)
#  index_on_call_periods_on_starts_at_rotation_unique  (starts_at) UNIQUE WHERE ((source)::text = 'rotation'::text)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (override_id => on_call_overrides.id) ON DELETE => cascade
#
class OnCall::PeriodSerializer < BaseSerializer
  attributes(
    id: { type: :string },
    source: { type: :string },
    employee_id: { type: :string },
    override_id: { type: :string, optional: true },
  )

  type :string
  def employee_name
    @object.employee&.person&.name
  end

  type :string, optional: true
  def employee_color
    @object.employee&.color
  end

  type :string
  def employee_slug
    @object.employee&.slug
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
