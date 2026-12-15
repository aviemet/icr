class Households::IndexSerializer < ApplicationSerializer
  object_as :household, model: "Household"

  include Persisted

  attributes(
    :slug,
    :name,
  )

  has_many :clients, serializer: Clients::MemberSerializer
end
