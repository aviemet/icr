class Vendors::IndexSerializer < ApplicationSerializer
  object_as :vendor, model: "Vendor"

  include Persisted

  attributes(
    :slug,
    :name,
    :notes,
    :category_id,
  )
end
