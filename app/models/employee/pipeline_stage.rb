# frozen_string_literal: true

# == Schema Information
#
# Table name: employee_pipeline_stages
#
#  id         :uuid             not null, primary key
#  active     :boolean          default(TRUE), not null
#  name       :string           not null
#  position   :integer          default(0), not null
#  slug       :string           not null
#  system     :boolean          default(FALSE), not null
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_employee_pipeline_stages_on_active    (active)
#  index_employee_pipeline_stages_on_name      (name) UNIQUE
#  index_employee_pipeline_stages_on_position  (position)
#  index_employee_pipeline_stages_on_slug      (slug) UNIQUE
#
class Employee::PipelineStage < ApplicationRecord
  self.table_name = "employee_pipeline_stages"

  extend FriendlyId

  friendly_id :name, use: [:slugged, :history]

  resourcify

  has_many :employees, class_name: "Employee",
    dependent: :nullify, inverse_of: :pipeline_stage

  validates :name, presence: true, uniqueness: true
  validates :slug, presence: true, uniqueness: true
  validates :position, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  before_update :protect_system_slug
  before_destroy :abort_system_destroy
  validate :prevent_system_destroy, on: :destroy

  scope :active, -> { where(active: true) }
  scope :ordered, -> { order(:position, :name) }

  def in_use?
    employees.exists?
  end

  def remove
    if system? || in_use?
      update(active: false) ? :archived : false
    else
      destroy ? :destroyed : false
    end
  end

  def to_s
    name
  end

  private

  def prevent_system_destroy
    return unless system?

    errors.add(:base, "system pipeline stages cannot be deleted")
  end

  def abort_system_destroy
    return unless system?

    throw(:abort)
  end

  def protect_system_slug
    return unless system?
    return unless will_save_change_to_slug?

    self.slug = slug_in_database
  end
end
