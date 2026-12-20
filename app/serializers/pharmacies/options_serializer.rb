class Pharmacies::OptionsSerializer < ApplicationSerializer
  object_as :pharmacy, model: "Pharmacy"

  attributes(
    :id,
    :name,
    :phone,
  )
end
