# == Schema Information
#
# Table name: employees_trainings
#
#  id           :uuid             not null, primary key
#  completed_at :datetime
#  started_at   :datetime
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  employee_id  :uuid             not null
#  training_id  :uuid             not null
#
# Indexes
#
#  index_employees_trainings_on_employee_id                  (employee_id)
#  index_employees_trainings_on_employee_id_and_training_id  (employee_id,training_id) UNIQUE
#  index_employees_trainings_on_training_id                  (training_id)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (training_id => trainings.id)
#
class Employee::EmployeesTraining < ApplicationRecord
  include OnCall::AutoAddTrigger
  self.table_name = "employees_trainings"

  include PgSearchable
  pg_search_config(
    against: [:completed_at],
    associated_against: {
      employee: [:number],
      training: [:name],
    },
  )

  resourcify

  belongs_to :employee
  belongs_to :training

  validates :training_id, uniqueness: { scope: :employee_id }
  validate :completed_at_after_started_at

  def status
    if completed_at.present?
      :completed
    elsif started_at.present?
      :in_progress
    else
      :not_started
    end
  end

  scope :includes_associated, -> { includes([:employee, :training]) }

  private

  def completed_at_after_started_at
    return if started_at.blank? || completed_at.blank?
    return if completed_at.to_i >= started_at.to_i

    errors.add(:completed_at, "must be after started_at")
  end
end
