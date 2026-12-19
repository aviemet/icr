class Employee::Departments::IndexSerializer < ApplicationSerializer
  object_as :department, model: "Employee::Department"

  include Persisted

  attributes(
    :slug,
    :name,
    :description,
    :position,
  )
end
