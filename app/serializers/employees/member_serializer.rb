class Employees::MemberSerializer < ApplicationSerializer
  object_as :employee, model: "Employee"

  include Persisted
  include PersonFields

  attributes(
    :slug,
  )
end
