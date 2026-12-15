class Clients::OptionsSerializer < ApplicationSerializer
  object_as :client, model: :Client

  include Persisted
  include PersonFields
  include ColorMappingFields

  attributes(
    :slug,
    :number,
    :color,
    :active_at,
    :inactive_at,
  )

  type :boolean, optional: false
  def custom_attendant_colors # rubocop:disable Naming/PredicateMethod
    @object.custom_attendant_colors?
  end
end
