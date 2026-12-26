# frozen_string_literal: true

module Evv
  module PayrollGuard
    private

    def finalized_period?(shift, *times)
      return true if shift.timesheet&.pay_period&.finalized?

      times.compact.any? { |time| PayPeriod.finalized_covering?(time) }
    end

    # Shift#invalidate_approvals! also reopens every calculated pay period the paid time touches.
    def invalidate_payroll!(shift)
      shift.association(:clock_entry).reset
      shift.invalidate_approvals!
    end
  end
end
