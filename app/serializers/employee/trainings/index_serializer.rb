class Employee::Trainings::IndexSerializer < ApplicationSerializer
  object_as :training, model: "Employee::Training"

  include Persisted

  attributes(
    :name,
    :description,
    :estimated_minutes,
    :status,
  )

  has_many :clients, serializer: Clients::MemberSerializer
end
