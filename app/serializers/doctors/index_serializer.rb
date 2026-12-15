class Doctors::IndexSerializer < ApplicationSerializer
  object_as :doctor, model: "Doctor"

  include Persisted
  include PersonFields

  attributes(
    :slug,
    :specialty,
    :practice_name,
  )

  belongs_to :person, serializer: People::OptionsSerializer
end
