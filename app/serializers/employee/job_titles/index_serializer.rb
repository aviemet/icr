class Employee::JobTitles::IndexSerializer < ApplicationSerializer
  object_as :job_title, model: "Employee::JobTitle"

  include Persisted

  attributes(
    :slug,
    :name,
    :description,
    :department_id,
    :position,
  )

  belongs_to :department, serializer: Employee::DepartmentSerializer, optional: true
end
