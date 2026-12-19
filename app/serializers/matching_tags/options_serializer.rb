class MatchingTags::OptionsSerializer < ApplicationSerializer
  object_as :matching_tag, model: "MatchingTag"

  include Persisted

  attributes(
    :name,
    :active,
  )
end
