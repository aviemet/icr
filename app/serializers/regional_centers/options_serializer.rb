class RegionalCenters::OptionsSerializer < ApplicationSerializer
  object_as :regional_center, model: "RegionalCenter"

  include Persisted

  attributes(
    :code,
    :name,
  )

  type :string, optional: true
  def street
    regional_center.addresses.first&.address
  end

  type :string, optional: true
  def city
    regional_center.addresses.first&.city
  end
end
