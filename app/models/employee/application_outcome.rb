# frozen_string_literal: true

# == Schema Information
#
# Table name: employee_application_outcomes
#
#  id                :uuid             not null, primary key
#  eligible_for_hire :boolean          default(FALSE), not null
#  kind              :integer          not null
#  reason            :text             not null
#  recorded_at       :datetime         not null
#  superseded_at     :datetime
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  employee_id       :uuid             not null
#  recorded_by_id    :uuid
#
# Indexes
#
#  index_employee_application_outcomes_current_per_employee  (employee_id) UNIQUE WHERE (superseded_at IS NULL)
#  index_employee_application_outcomes_on_employee_id        (employee_id)
#  index_employee_application_outcomes_on_recorded_by_id     (recorded_by_id)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (recorded_by_id => users.id)
#
class Employee::ApplicationOutcome < ApplicationRecord
  self.table_name = "employee_application_outcomes"

  belongs_to :employee
  belongs_to :recorded_by, class_name: "User", optional: true

  enum :kind, {
    declined: 0,
    withdrawn: 1,
  }

  validates :kind, presence: true
  validates :reason, presence: true
  validates :recorded_at, presence: true
  validate :only_one_current_outcome_per_employee, on: :create

  scope :current, -> { where(superseded_at: nil) }
  scope :includes_associated, -> { includes(:recorded_by) }

  def current?
    superseded_at.nil?
  end

  def supersede!(at: Time.current)
    update!(superseded_at: at)
  end

  private

  def only_one_current_outcome_per_employee
    return if employee.blank?
    return if superseded_at.present?

    if employee.application_outcomes.current.where.not(id: id).exists?
      errors.add(:base, "Employee already has a current application outcome")
    end
  end
end
