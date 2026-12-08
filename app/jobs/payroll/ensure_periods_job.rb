class Payroll::EnsurePeriodsJob < ApplicationJob
  queue_as :default

  def perform
    Payroll::EnsurePeriods.call
  end
end
