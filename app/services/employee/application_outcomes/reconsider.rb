# frozen_string_literal: true

class Employee::ApplicationOutcomes::Reconsider
  def self.call(employee:)
    new(employee:).call
  end

  def initialize(employee:)
    @employee = employee
  end

  def call
    raise ArgumentError, "Employee must be an applicant" unless employee.applicant?

    outcome = employee.application_outcomes.current.first
    raise ArgumentError, "No current application outcome" if outcome.blank?

    ActiveRecord::Base.transaction do
      outcome.supersede!
      employee.update!(eligible_for_hire: true, ineligibility_reason: nil)
      employee.association(:current_application_outcome).reset
      employee
    end
  end

  private

  attr_reader :employee
end
