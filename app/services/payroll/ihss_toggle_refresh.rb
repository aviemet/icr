# frozen_string_literal: true

module Payroll
  class IhssToggleRefresh
    def self.call(pay_period:, shift:, occurrence_starts_at:, ihss:, client_id: nil, ihss_hours: nil)
      new(
        pay_period: pay_period,
        shift: shift,
        occurrence_starts_at: occurrence_starts_at,
        ihss: ihss,
        client_id: client_id,
        ihss_hours: ihss_hours,
      ).call
    end

    def initialize(pay_period:, shift:, occurrence_starts_at:, ihss:, client_id:, ihss_hours:)
      @pay_period = pay_period
      @shift = shift
      @occurrence_starts_at = occurrence_starts_at
      @ihss = ihss
      @client_id = client_id.presence&.to_s
      @ihss_hours = ihss_hours
    end

    def call
      employee_id = @shift.employee_id.to_s
      occurrence_id = ShiftOccurrence.interval_id_for(
        @shift.id,
        @occurrence_starts_at,
        recurring: @shift.calendar_event.recurring_patterns.any?,
      )
      window = Hours::PeriodWindow.for(@pay_period)
      intervals = WorkIntervalCollectors::ScheduledShifts.new.intervals_for(
        pay_period: @pay_period,
        employee_ids: [@shift.employee_id],
        range_start: lookback_starts_at,
        range_end: window.ends_at,
      )
      hours = EmployeePeriodHours.call(
        @pay_period,
        [@shift.employee_id],
        collector: StaticIntervals.new(intervals),
      )[employee_id] || {}
      client_ids = affected_client_ids(intervals)
      ledger = ledger_for(client_ids)
      period_hours = ledger.client_hours_within(window.starts_at, window.ends_at)
      months = ClientPeriodIhssHours.months_for(@pay_period)

      {
        id: occurrence_id,
        ihss: @ihss,
        ihss_hours: requested_hours(occurrence_id, ledger, intervals),
        ihss_requested_hours: ledger.requested_by_interval[occurrence_id].to_f,
        ihss_applied_hours: ledger.applied_hours(occurrence_id),
        ihss_applied_hours_by_occurrence: applied_by_occurrence(ledger, window),
        ihss_month_usage: ledger.month_usage_for(client_ids, months),
        ihss_hours_used: @client_id.present? ? period_hours.fetch(@client_id, 0.0).round(2) : nil,
        shift_ot_hours: zero_filled_shift_ot_hours(intervals, hours[:shift_ot_hours] || {}),
        employee_hours: hours.except(:shift_ot_hours, :client_hours),
        employee_client_hours: @client_id.present? ? client_hours_for(hours, @client_id) : nil,
      }.compact
    end

    private

    class StaticIntervals < WorkIntervalCollectors::ScheduledShifts
      def initialize(intervals)
        super()
        @intervals = intervals
      end

      def intervals_for(**)
        @intervals
      end
    end

    def affected_client_ids(intervals)
      ids = intervals.flat_map(&:client_ids)
      ids << @client_id if @client_id.present?
      ids.uniq
    end

    def ledger_for(client_ids)
      window = Hours::PeriodWindow.for(@pay_period)
      IhssLedger.call(
        client_ids: client_ids,
        range_start: window.starts_at,
        range_end: window.ends_at,
      )
    end

    def requested_hours(occurrence_id, ledger, intervals)
      return unless @ihss

      ledger.requested_by_interval[occurrence_id] ||
        intervals.find { |interval| interval.id.to_s == occurrence_id }&.duration_hours&.round(2)
    end

    def applied_by_occurrence(ledger, window)
      ledger.applied_by_occurrence(window.starts_at, window.ends_at)
    end

    def client_hours_for(hours, client_id)
      row = hours[:client_hours] || {}
      slice = row[client_id.to_s] || row[client_id.to_sym] || {}
      {
        @shift.employee_id.to_s => {
          regular_hours: slice[:regular_hours].to_f,
          ot_hours: slice[:ot_hours].to_f,
          double_time_hours: slice[:double_time_hours].to_f,
          ihss_hours: slice[:ihss_hours].to_f,
        },
      }
    end

    def zero_filled_shift_ot_hours(intervals, shift_ot_hours)
      intervals.each_with_object({}) do |interval, hash|
        next if interval.id.blank?

        hash[interval.id.to_s] = shift_ot_hours.fetch(interval.id.to_s, 0.0)
      end
    end

    def lookback_starts_at
      week_start = @pay_period.starts_at.to_date.beginning_of_week(Setting.overtime_workweek_start.to_sym)
      Time.zone.local(week_start.year, week_start.month, week_start.day).beginning_of_day
    end
  end
end
