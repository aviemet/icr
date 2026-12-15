class Employee::Interviews::IndexSerializer < ApplicationSerializer
  object_as :employee_interview, model: "Employee::Interview"

  include Persisted

  attributes(
    :scheduled_at,
    :notes,
    :employee_id,
    :location,
    :interview_type,
  )
end
