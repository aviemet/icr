class People::OptionsSerializer < ApplicationSerializer
  object_as :person, model: "Person"

  include Persisted

  attributes(
    :slug,
    :first_name,
    :middle_name,
    :last_name,
    :nick_name,
    :dob,
  )

  type :string
  delegate :name, to: :@object
end
