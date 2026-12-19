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
class MatchingTag < ApplicationRecord
  extend FriendlyId

  friendly_id :name, use: [:slugged, :history]

  has_many :client_matching_taggings,
    class_name: "Client::MatchingTagging",
    dependent: :restrict_with_exception,
    inverse_of: :matching_tag
  has_many :employee_matching_taggings,
    class_name: "Employee::MatchingTagging",
    dependent: :restrict_with_exception,
    inverse_of: :matching_tag

  validates :name, presence: true, uniqueness: true
  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  scope :active, -> { where(active: true) }
  scope :ordered, -> { order(:position, :name) }

  def self.assignable_for(current_tags, tag_ids)
    where(id: tag_ids)
      .merge(active.or(where(id: current_tags.map(&:id))))
      .to_a
  end

  def to_s
    name
  end

  def in_use?
    client_matching_taggings.exists? || employee_matching_taggings.exists?
  end

  def remove
    if in_use?
      update(active: false) ? :archived : false
    else
      destroy ? :destroyed : false
    end
  end
end
