module Evv
  # Finished client visits nobody clocked, limited to those whose times can still be entered.
  # Without a period or a shift it looks back to the start of the previous pay period.
  class MissingPunches
    PRELOADS = [
      :clock_entry,
      :service_type,
      { employee: :person, timesheet: :pay_period, calendar_event: { clients: :person } },
    ].freeze

    def self.call(shifts, period: nil, shift_id: nil)
      new(shifts, period: period, shift_id: shift_id).call
    end

    def initialize(shifts, period:, shift_id:)
      @shifts = shifts
      @period = period
      @shift_id = shift_id
    end

    def call
      missing = candidates.select { |shift| ClockRequirement.issue_for(shift) == :missing }
      missing.reject { |shift| locked?(shift) }.sort_by(&:starts_at).reverse
    end

    private

    def candidates
      @shifts
        .where(calendar_event_id: Calendar::Event.where(ends_at: ..Time.current).select(:id))
        .where.not(id: ClockEntry.select(:shift_id))
        .where(id: selected_shifts.select(:id))
        .preload(*PRELOADS)
    end

    def selected_shifts
      return Shift.where(id: @shift_id) if @shift_id.present?
      return PayPeriod.shifts_overlapping_period(@period) if @period

      previous_start, = Payroll::Period.previous_period_dates(Time.zone.today)
      Shift.paid_between(previous_start.beginning_of_day, Time.current)
    end

    # The same lock RecordMissedVisit applies, read once for the whole list.
    def locked?(shift)
      return true if shift.timesheet&.pay_period&.finalized?

      finalized_ranges.any? { |range| range.cover?(shift.starts_at) || range.cover?(shift.ends_at) }
    end

    def finalized_ranges
      @finalized_ranges ||= PayPeriod.where.not(finalized_at: nil).pluck(:starts_at, :ends_at).map { |from, to| from..to }
    end
  end
end
