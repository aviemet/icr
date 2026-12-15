# frozen_string_literal: true

module Payroll
  class PeriodContext
    def self.for(pay_period)
      new(pay_period)
    end

    def initialize(pay_period)
      @pay_period = pay_period
    end

    def shifts
      @shifts ||= PayPeriod.shifts_overlapping_period(@pay_period)
        .includes(
          :employee,
          :timesheet,
          calendar_event: [:recurring_patterns, :event_exceptions, { clients: :person }],
        )
        .to_a
    end

    def assigned_shifts
      @assigned_shifts ||= shifts.select { |shift| shift.employee_id.present? }
    end

    def employee_ids
      @employee_ids ||= assigned_shifts.map(&:employee_id).uniq
    end

    def client_ids
      @client_ids ||= assigned_shifts.flat_map { |shift| Array(shift.calendar_event&.clients).map(&:id) }.uniq
    end

    def hours
      @hours ||= if SnapshotHours.ready?(@pay_period)
                   SnapshotHours.call(@pay_period, employee_ids: employee_ids)
                 else
                   EmployeePeriodHours.call(@pay_period, employee_ids)
                 end
    end

    def client_hours_for(client_id)
      key = client_id.to_s
      hours.transform_values do |row|
        client_hours = row[:client_hours] || {}
        client_row = client_hours[key] || client_hours[key.to_sym]
        {
          regular_hours: client_row&.[](:regular_hours).to_f,
          ot_hours: client_row&.[](:ot_hours).to_f,
          double_time_hours: client_row&.[](:double_time_hours).to_f,
          ihss_hours: client_row&.[](:ihss_hours).to_f,
        }
      end
    end

    def ledger
      @ledger ||= begin
        window = Hours::PeriodWindow.for(@pay_period)
        IhssLedger.call(
          client_ids: client_ids,
          range_start: window.starts_at,
          range_end: window.ends_at,
        )
      end
    end

    def occurrences
      @occurrences ||= @pay_period.shift_occurrences(assigned_shifts)
    end

    def exception_counts
      @exception_counts ||= employee_ids.each_with_object({}) do |employee_id, hash|
        employee_shifts = assigned_shifts.select { |shift| shift.employee_id == employee_id }
        data = ShiftExceptions.call(employee_shifts)
        hash[employee_id.to_s] = { exception_count: data[:exception_count] }
      end
    end

    def live_summary
      live_summary_service.call
    end

    def display_summary
      return display_summary_service.current_summary if snapshot_ready?

      live_summary.except(:exception_counts)
    end

    def eligibility
      FinalizeEligibility.call(@pay_period, summary: display_summary)
    end

    def ihss_usage(client_ids: self.client_ids)
      ClientPeriodIhssHours.with_month_usage(
        pay_period: @pay_period,
        client_ids: client_ids,
        ledger: ledger,
      )
    end

    def applied_by_occurrence
      window = Hours::PeriodWindow.for(@pay_period)
      ledger.applied_by_occurrence(window.starts_at, window.ends_at)
    end

    def shift_maps(employee_ids: self.employee_ids)
      ot = {}
      double_time = {}
      Array(employee_ids).each do |employee_id|
        hours_data = hours[employee_id.to_s] || {}
        ot.merge!(hours_data[:shift_ot_hours] || {})
        double_time.merge!(hours_data[:shift_double_time_hours] || {})
      end
      {
        ot: ot.transform_keys(&:to_s),
        double_time: double_time.transform_keys(&:to_s),
      }
    end

    private

    def live_summary_service
      @live_summary_service ||= PeriodSummary.new(
        @pay_period,
        employee_ids: employee_ids,
        hours: hours,
        exception_counts: exception_counts,
        shifts: assigned_shifts,
      )
    end

    def display_summary_service
      @display_summary_service ||= PeriodSummary.new(
        @pay_period,
        employee_ids: employee_ids,
      )
    end

    def snapshot_ready?
      (@pay_period.calculated? || @pay_period.finalized?) &&
        (@pay_period.calculated_summary.present? || @pay_period.finalized_summary.present?)
    end
  end
end
