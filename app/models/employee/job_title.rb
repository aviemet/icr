# == Schema Information
#
# Table name: job_titles
#
#  id            :uuid             not null, primary key
#  description   :text
#  name          :string           not null
#  position      :integer          default(0), not null
#  slug          :string           not null
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  department_id :uuid
#
# Indexes
#
#  index_job_titles_on_department_id  (department_id)
#  index_job_titles_on_position       (position)
#  index_job_titles_on_slug           (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (department_id => departments.id)
#
class Employee::JobTitle < ApplicationRecord
  self.table_name = "job_titles"

  extend FriendlyId
  friendly_id :name, use: [:slugged, :history]

  include PgSearchable
  pg_search_config(against: [:name, :description])

  resourcify
  rolify role_join_table_name: :job_titles_roles

  belongs_to :department, class_name: "Employee::Department", inverse_of: :job_titles, optional: true

  has_many :employees_job_titles,
    class_name: "Employee::EmployeesJobTitle",
    dependent: :nullify
  has_many :employees, through: :employees_job_titles

  has_many :active_employees_job_titles, -> {
    where("starts_at <= ? AND (ends_at IS NULL OR ends_at >= ?)", Date.current, Date.current)
  }, class_name: "Employee::EmployeesJobTitle", dependent: nil, inverse_of: :job_title
  has_many :active_employees, through: :active_employees_job_titles, source: :employee

  validates :name, presence: true
  validates :position, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  before_validation :assign_default_position, on: :create

  scope :ordered, -> { order(:position, :name) }
  scope :ordered_by_department, -> {
    left_joins(:department).order(
      Arel.sql("CASE WHEN departments.id IS NULL THEN 1 ELSE 0 END, departments.position ASC, departments.name ASC, job_titles.position ASC, job_titles.name ASC"),
    )
  }
  scope :includes_associated, -> { includes(:department) }

  scope :includes_index, -> { includes_associated }
  scope :with_active_employees, -> { joins(:active_employees_job_titles).distinct }

  def permissions_hash
    Employee::JobTitle::PermissionsReader.call(self)
  end

  def sync_permissions!(permissions)
    Employee::JobTitle::SyncPermissions.call(self, permissions)
  end

  private

  def assign_default_position
    return unless position.blank? || position.zero?

    self.position = self.class.where(department_id: department_id).maximum(:position).to_i + 1
  end
end
