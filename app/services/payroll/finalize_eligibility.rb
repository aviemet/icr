# frozen_string_literal: true

module Payroll
  class FinalizeEligibility
    def self.call(pay_period, summary:)
      new(pay_period, summary: summary).call
    end

    def initialize(pay_period, summary:)
      @pay_period = pay_period
      @summary = summary
    end

    def call
      reason = blocked_reason
      {
        can_finalize: reason.nil?,
        finalize_blocked_reason: reason,
        can_approve: !@pay_period.finalized?,
        can_export: @pay_period.finalized?,
        can_calculate: !@pay_period.finalized?,
        readiness_checklist: readiness_checklist,
      }
    end

    def blocked_reason
      return "already_finalized" if @pay_period.finalized?
      return "before_period_end" unless period_ended_passed?
      return "pending_approvals" unless all_approved_passed?

      nil
    end

    def readiness_checklist
      [
        { key: "period_ended", passed: period_ended_passed? },
        { key: "all_approved", passed: all_approved_passed? },
      ]
    end

    private

    def period_ended_passed?
      Date.current > @pay_period.ends_at.to_date
    end

    def all_approved_passed?
      @summary[:pending_count].to_i <= 0
    end
  end
end
