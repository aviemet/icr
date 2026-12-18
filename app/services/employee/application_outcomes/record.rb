# frozen_string_literal: true

class Employee::ApplicationOutcomes::Record
  def self.call(employee:, reason:, recorded_by: nil)
    new(employee:, reason:, recorded_by:).call
  end

  def initialize(employee:, reason:, recorded_by: nil)
    @employee = employee
    @reason = reason.to_s
    @recorded_by = recorded_by
  end

  def call
    raise ArgumentError, "Employee must be an applicant" unless employee.applicant?
    raise ArgumentError, "Application already closed" if employee.application_outcomes.current.exists?

    ActiveRecord::Base.transaction do
      employee.offers.open.find_each { |offer| offer.update!(status: :withdrawn) }
      outcome = employee.application_outcomes.create!(
        reason: reason,
        recorded_at: Time.current,
        recorded_by: recorded_by,
      )
      employee.association(:current_application_outcome).reset
      employee.association(:offers).reset
      outcome
    end
  end

  private

  attr_reader :employee, :reason, :recorded_by
end
