module Evv
  class Reconcile
    Result = Data.define(:success?, :clock_entry, :error)

    def self.call(clock_entry:, reconciled_starts_at: nil, reconciled_ends_at: nil, revision_reason_code: nil,
                  employee_note: nil, verify: false)
      new(
        clock_entry: clock_entry,
        reconciled_starts_at: reconciled_starts_at,
        reconciled_ends_at: reconciled_ends_at,
        revision_reason_code: revision_reason_code,
        employee_note: employee_note,
        verify: verify,
      ).call
    end

    def initialize(clock_entry:, reconciled_starts_at:, reconciled_ends_at:, revision_reason_code:, employee_note:, verify:)
      @clock_entry = clock_entry
      @reconciled_starts_at = reconciled_starts_at
      @reconciled_ends_at = reconciled_ends_at
      @revision_reason_code = revision_reason_code
      @employee_note = employee_note
      @verify = verify
    end

    def call
      return failure("Pay period is finalized and locked.") if finalized_period?

      times_changed = @reconciled_starts_at.present? || @reconciled_ends_at.present?
      if times_changed && @revision_reason_code.blank?
        return failure("A revision reason is required when adjusting clock times.")
      end

      @clock_entry.employee_note = @employee_note if !@employee_note.nil?
      if @reconciled_starts_at.present?
        @clock_entry.reconciled_starts_at = Time.zone.parse(@reconciled_starts_at.to_s)
      end
      if @reconciled_ends_at.present?
        @clock_entry.reconciled_ends_at = Time.zone.parse(@reconciled_ends_at.to_s)
      end
      @clock_entry.revision_reason_code = @revision_reason_code if @revision_reason_code.present?

      if @verify
        return failure("Cannot verify a clock entry without both start and end times.") unless @clock_entry.complete_interval?

        @clock_entry.status = "verified"
        @clock_entry.verified_at = Time.current
      end

      if @clock_entry.save
        invalidate_payroll! if times_changed || @verify
        Result.new(success?: true, clock_entry: @clock_entry, error: nil)
      else
        failure(@clock_entry.errors.full_messages.to_sentence)
      end
    end

    private

    def finalized_period?
      @clock_entry.shift.timesheet&.pay_period&.finalized? == true
    end

    def invalidate_payroll!
      pay_period = @clock_entry.shift.timesheet&.pay_period
      pay_period&.invalidate_calculation!
      @clock_entry.shift.invalidate_approvals! if @clock_entry.shift.respond_to?(:invalidate_approvals!)
    end

    def failure(message)
      Result.new(success?: false, clock_entry: @clock_entry, error: message)
    end
  end
end
