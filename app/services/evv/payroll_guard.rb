# frozen_string_literal: true

module Evv
  module PayrollGuard
    private

    def finalized_period?(shift)
      shift.timesheet&.pay_period&.finalized? == true
    end

    # Shift#invalidate_approvals! also reopens a calculated pay period.
    def invalidate_payroll!(shift)
      shift.invalidate_approvals!
    end
  end
end
