# frozen_string_literal: true

class Employee::Offers::Reject
  def self.call(employee:, reason: nil, eligible_for_hire: false, recorded_by: nil)
    new(
      employee:,
      reason:,
      eligible_for_hire:,
      recorded_by:,
    ).call
  end

  def initialize(employee:, reason: nil, eligible_for_hire: false, recorded_by: nil)
    @employee = employee
    @reason = reason
    @eligible_for_hire = eligible_for_hire
    @recorded_by = recorded_by
  end

  def call
    raise ArgumentError, "Employee must be an applicant" unless employee.applicant?

    open_offer = employee.offers.open.first
    raise ArgumentError, "No open offer" if open_offer.blank?

    ActiveRecord::Base.transaction do
      open_offer.update!(status: :declined)
      Employee::ApplicationOutcomes::Record.call(
        employee: employee,
        kind: :declined,
        reason: reason.presence || "Offer declined",
        eligible_for_hire: eligible_for_hire,
        recorded_by: recorded_by,
      )
    end
  end

  private

  attr_reader :employee, :reason, :eligible_for_hire, :recorded_by
end
