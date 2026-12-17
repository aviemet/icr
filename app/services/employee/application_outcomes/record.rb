# frozen_string_literal: true

class Employee::ApplicationOutcomes::Record
  def self.call(employee:, kind:, reason:, eligible_for_hire:, recorded_by: nil)
    new(
      employee:,
      kind:,
      reason:,
      eligible_for_hire:,
      recorded_by:,
    ).call
  end

  def initialize(employee:, kind:, reason:, eligible_for_hire:, recorded_by: nil)
    @employee = employee
    @kind = kind.to_s
    @reason = reason.to_s
    @eligible_for_hire = eligible_for_hire
    @recorded_by = recorded_by
  end

  def call
    raise ArgumentError, "Employee must be an applicant" unless employee.applicant?
    raise ArgumentError, "Application already closed" if employee.application_outcomes.current.exists?

    ActiveRecord::Base.transaction do
      outcome = employee.application_outcomes.create!(
        kind: kind,
        reason: reason.presence || default_reason,
        eligible_for_hire: eligible_for_hire,
        recorded_at: Time.current,
        recorded_by: recorded_by,
      )
      employee.update!(
        eligible_for_hire: eligible_for_hire,
        ineligibility_reason: outcome.reason,
      )
      employee.association(:current_application_outcome).reset
      outcome
    end
  end

  private

  attr_reader :employee, :kind, :reason, :eligible_for_hire, :recorded_by

  def default_reason
    kind == "withdrawn" ? "Application withdrawn" : "Not hired"
  end
end
