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
class Employee::ApplicationOutcomeSerializer < ApplicationSerializer
  object_as :application_outcome, model: "Employee::ApplicationOutcome"

  attributes(
    :kind,
    :reason,
    :eligible_for_hire,
    :recorded_at,
    :superseded_at,
  )
end
