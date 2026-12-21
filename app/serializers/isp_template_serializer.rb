class IspTemplateSerializer < ApplicationSerializer
  attributes(
    :name,
    :slug,
    :description,
    :review_cadence,
    :active,
    :position,
  )
end
