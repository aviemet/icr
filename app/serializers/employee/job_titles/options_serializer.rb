class Employee::JobTitles::OptionsSerializer < ApplicationSerializer
  object_as :job_title, model: "Employee::JobTitle"

  include Persisted

  attributes(
    :slug,
    :name,
    :position,
  )

  type :string, optional: true
  def department_name
    @object.department&.name
  end

  type :integer, optional: true
  def department_position
    @object.department&.position
  end
end
