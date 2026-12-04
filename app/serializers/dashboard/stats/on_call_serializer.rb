class Dashboard::Stats::OnCallSerializer < BaseSerializer
  attributes(
    label: { type: :string },
    phone: { type: :string, optional: true },
    overridden: { type: :boolean },
  )

  type :string
  def employee_name
    @object.employee.person.name
  end

  type :string
  def employee_slug
    @object.employee.slug
  end

  type :string, optional: true
  def employee_color
    @object.employee.color
  end

  type :string
  def starts_at
    @object.starts_at.iso8601
  end

  type :string
  def ends_at
    @object.ends_at.iso8601
  end

  type :string, optional: true
  def rotation_employee_name
    @object.rotation_employee&.person&.name
  end
end
