module Evv
  class Reconcile
    include PayrollGuard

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
      starts_at = parse(@reconciled_starts_at)
      ends_at = parse(@reconciled_ends_at)
      return failure(:invalid_time) if starts_at == :invalid || ends_at == :invalid

      paid_before = [@clock_entry.effective_starts_at, @clock_entry.effective_ends_at]
      return failure(:period_finalized) if finalized_period?(@clock_entry.shift, *paid_before, starts_at, ends_at)

      times_changed = starts_at.present? || ends_at.present?
      return failure(:reason_required) if times_changed && @revision_reason_code.blank?

      @clock_entry.employee_note = @employee_note unless @employee_note.nil?
      @clock_entry.reconciled_starts_at = starts_at if starts_at
      @clock_entry.reconciled_ends_at = ends_at if ends_at
      @clock_entry.revision_reason_code = @revision_reason_code if @revision_reason_code.present?

      if @verify
        return failure(:incomplete_interval) unless @clock_entry.complete_interval?

        @clock_entry.status = "verified"
        @clock_entry.verified_at = Time.current
      end

      unless @clock_entry.save
        return Result.new(success?: false, clock_entry: @clock_entry, error: @clock_entry.errors.full_messages.to_sentence)
      end

      if times_changed || @verify
        invalidate_payroll!(@clock_entry.shift)
        PayPeriod.invalidate_calculations_between!(*paid_before)
      end
      Result.new(success?: true, clock_entry: @clock_entry, error: nil)
    end

    private

    def parse(value)
      return if value.blank?
      return value.in_time_zone if value.acts_like?(:time)

      Time.zone.parse(value.to_s) || :invalid
    rescue ArgumentError
      :invalid
    end

    def failure(key)
      Result.new(success?: false, clock_entry: @clock_entry, error: I18n.t("evv.errors.#{key}"))
    end
  end
end
