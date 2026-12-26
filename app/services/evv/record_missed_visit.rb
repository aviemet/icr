module Evv
  # Enters the times of a finished visit nobody clocked. The employee's own times wait for review;
  # a reviewer's times are verified as they are saved.
  class RecordMissedVisit
    include PayrollGuard

    Result = Data.define(:success?, :clock_entry, :error)

    def self.call(shift:, starts_at:, ends_at:, revision_reason_code:, note: nil, verify: false)
      new(
        shift: shift,
        starts_at: starts_at,
        ends_at: ends_at,
        revision_reason_code: revision_reason_code,
        note: note,
        verify: verify,
      ).call
    end

    def initialize(shift:, starts_at:, ends_at:, revision_reason_code:, note:, verify:)
      @shift = shift
      @starts_at = starts_at
      @ends_at = ends_at
      @revision_reason_code = revision_reason_code
      @note = note
      @verify = verify
    end

    def call
      return failure(:already_clocked) if @shift.clock_entry.present?
      return failure(:not_missing) unless ClockRequirement.issue_for(@shift) == :missing
      return failure(:times_required) if @starts_at.blank? || @ends_at.blank?

      recorded_at = Time.current
      punches = [@starts_at, @ends_at].map { |time| PunchTime.call(time, recorded_at: recorded_at) }
      return failure(:invalid_time) if punches.any? { |punch| punch.error == :invalid_time }
      return failure(:future_visit) if punches.any?(&:error)

      starts_at, ends_at = punches.map(&:time)
      return failure(:end_before_start) if ends_at <= starts_at
      return failure(:outside_shift) unless starts_at < @shift.ends_at && ends_at > @shift.starts_at
      return failure(:reason_required) unless Setting.evv_revision_reasons.include?(@revision_reason_code)
      return failure(:period_finalized) if finalized_period?(@shift, starts_at, ends_at)

      save(starts_at, ends_at, recorded_at)
    rescue ActiveRecord::RecordNotUnique
      failure(:already_clocked)
    end

    private

    def save(starts_at, ends_at, recorded_at)
      entry = ClockEntry.new(
        shift: @shift,
        employee: @shift.employee,
        clocked_in_at: starts_at,
        clocked_out_at: ends_at,
        clock_in_recorded_at: recorded_at,
        clock_out_recorded_at: recorded_at,
        clock_in_source: "manual",
        clock_out_source: "manual",
        clock_out_geofence_status: "unavailable",
        revision_reason_code: @revision_reason_code,
        employee_note: @note.presence,
        status: @verify ? "verified" : "needs_review",
        verified_at: (recorded_at if @verify),
      )
      entry.variance_minutes = entry.duration_variance_minutes

      if ClockEntry.transaction(requires_new: true) { entry.save }
        invalidate_payroll!(@shift)
        Result.new(success?: true, clock_entry: entry, error: nil)
      elsif entry.errors.of_kind?(:shift_id, :taken)
        failure(:already_clocked)
      else
        Result.new(success?: false, clock_entry: nil, error: entry.errors.full_messages.to_sentence)
      end
    end

    def failure(key)
      Result.new(success?: false, clock_entry: nil, error: I18n.t("evv.errors.#{key}"))
    end
  end
end
