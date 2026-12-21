# == Schema Information
#
# Table name: isp_templates
#
#  id             :uuid             not null, primary key
#  active         :boolean          default(TRUE), not null
#  description    :text
#  name           :string           not null
#  position       :integer          default(0), not null
#  review_cadence :integer          default("quarterly"), not null
#  slug           :string           not null
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#
# Indexes
#
#  index_isp_templates_on_active  (active)
#  index_isp_templates_on_name    (name) UNIQUE
#  index_isp_templates_on_slug    (slug) UNIQUE
#
class IspTemplate < ApplicationRecord
  extend FriendlyId

  friendly_id :name, use: [:slugged, :history]

  resourcify

  enum :review_cadence, {
    quarterly: 0,
    semi_annual: 1,
    annual: 2,
  }

  has_many :isp_template_objectives,
    -> { order(:position, :created_at) },
    dependent: :destroy,
    inverse_of: :isp_template
  has_many :client_isps,
    class_name: "Client::Isp",
    dependent: :nullify,
    inverse_of: :isp_template

  accepts_nested_attributes_for :isp_template_objectives, allow_destroy: true, reject_if: :all_blank

  validates :name, presence: true, uniqueness: true
  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  scope :active, -> { where(active: true) }
  scope :ordered, -> { order(:position, :name) }
  scope :includes_associated, -> { includes(:isp_template_objectives) }

  def in_use?
    client_isps.exists?
  end

  def remove
    if in_use?
      update(active: false) ? :archived : false
    else
      destroy ? :destroyed : false
    end
  end

  def to_s
    name
  end
end
