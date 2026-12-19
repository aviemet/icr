# == Schema Information
#
# Table name: departments
#
#  id          :uuid             not null, primary key
#  description :text
#  name        :string           not null
#  position    :integer          default(0), not null
#  slug        :string           not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#
# Indexes
#
#  index_departments_on_position  (position)
#  index_departments_on_slug      (slug) UNIQUE
#
class Employee::Department < ApplicationRecord
  self.table_name = "departments"

  extend FriendlyId
  friendly_id :name, use: [:slugged, :history]

  include PgSearchable
  pg_search_config(against: [:name, :description])

  has_many :job_titles,
    class_name: "Employee::JobTitle",
    dependent: :nullify,
    inverse_of: :department

  validates :name, presence: true
  validates :position, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  before_validation :assign_default_position, on: :create

  scope :ordered, -> { order(:position, :name) }
  scope :includes_associated, -> { includes(:job_titles) }

  scope :includes_index, -> { all }

  private

  def assign_default_position
    return unless position.blank? || position.zero?

    self.position = self.class.maximum(:position).to_i + 1
  end
end
