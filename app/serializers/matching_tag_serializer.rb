# == Schema Information
#
# Table name: matching_tags
#
#  id          :uuid             not null, primary key
#  active      :boolean          default(TRUE), not null
#  description :text
#  name        :string           not null
#  position    :integer          default(0), not null
#  slug        :string           not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#
# Indexes
#
#  index_matching_tags_on_active  (active)
#  index_matching_tags_on_name    (name) UNIQUE
#  index_matching_tags_on_slug    (slug) UNIQUE
#
class MatchingTagSerializer < ApplicationSerializer
  attributes(
    :name,
    :slug,
    :description,
    :active,
    :position,
  )
end
