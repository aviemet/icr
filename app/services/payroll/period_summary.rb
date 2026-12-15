# frozen_string_literal: true

module Payroll
  class PeriodSummary
    ARCHIVE_KEYS = %i[
      workflow_status
      approved_count
      pending_count
      flagged_count
      facilitator_pending_shift_count
      overtime_hours
      payroll_due_date
    ].freeze

    SHOW_COUNT_KEYS = %i[
      total_count
      approved_count
      pending_count
      flagged_count
      facilitator_pending_shift_count
    ].freeze

    def self.call(pay_period, employee_ids: nil)
      new(pay_period, employee_ids: employee_ids).call
    end

    def self.archive_row(pay_period, employee_ids: nil)
      new(pay_period, employee_ids: employee_ids).archive_row
    end

    def self.home_row(pay_period)
      new(pay_period).home_row
    end

    def self.current_summary(pay_period, employee_ids: nil)
      new(pay_period, employee_ids: employee_ids).current_summary
    end

    def initialize(pay_period, employee_ids: nil, hours: nil, exception_counts: nil, shifts: nil)
      @pay_period = pay_period
      @employee_ids = employee_ids
      @hours = hours
      @exception_counts = exception_counts
      @shifts = shifts
    end

    def call
      summary
    end

    def current_summary
      if @pay_period.finalized? && @pay_period.finalized_summary.present?
        return symbolize_summary(@pay_period.finalized_summary)
      end

      if @pay_period.calculated? && @pay_period.calculated_summary.present?
        return symbolize_summary(@pay_period.calculated_summary)
      end

      summary.except(:exception_counts)
    end

    def archive_row
      home_row
    end

    def home_row
      if @pay_period.finalized? && @pay_period.finalized_summary.present?
        return row_from_snapshot(@pay_period.finalized_summary)
      end

      if @pay_period.calculated? && @pay_period.calculated_summary.present?
        return row_from_snapshot(@pay_period.calculated_summary)
      end

      lightweight_row
    end

    def show_counts
      summary.slice(*SHOW_COUNT_KEYS)
    end

    private

    def employee_ids
      @employee_ids ||= @pay_period.employee_ids
    end

    def summary
      @summary ||= build_summary
    end

    def build_summary
      exceptions = exception_counts
      approved_count = Timesheet
        .where(pay_period_id: @pay_period.id, employee_id: employee_ids)
        .where.not(approved_at: nil)
        .count
      total_count = employee_ids.size
      hours = @hours || EmployeePeriodHours.call(@pay_period, employee_ids)
      hour_totals = sum_hour_totals(hours)
      period_end = @pay_period.ends_at.to_date
      due_date = Period.payroll_due_date(period_end)

      {
        pay_period_id: @pay_period.id.to_s,
        pay_period_slug: @pay_period.slug,
        starts_at: @pay_period.starts_at.iso8601,
        ends_at: @pay_period.ends_at.iso8601,
        payroll_due_date: due_date.strftime("%FT%T%:z"),
        finalized_at: @pay_period.finalized_at&.iso8601,
        run_status: @pay_period.run_status,
        workflow_status: workflow_status(period_end, approved_count, total_count),
        approval_window_open: !@pay_period.finalized? && Period.approval_window_open?(period_end),
        total_count: total_count,
        approved_count: approved_count,
        pending_count: total_count - approved_count,
        flagged_count: exceptions.count { |_id, data| data[:exception_count].to_i.positive? },
        facilitator_pending_shift_count: facilitator_pending_shift_count,
        **hour_totals,
        exception_counts: exceptions,
      }
    end

    def lightweight_row
      total_count, approved_count = Timesheet.where(pay_period_id: @pay_period.id).pick(
        Arel.sql("COUNT(*)"),
        Arel.sql("COUNT(approved_at)"),
      )
      total_count = total_count.to_i
      approved_count = approved_count.to_i
      period_end = @pay_period.ends_at.to_date
      due_date = Period.payroll_due_date(period_end)

      {
        id: @pay_period.id.to_s,
        slug: @pay_period.slug,
        starts_at: @pay_period.starts_at.iso8601,
        ends_at: @pay_period.ends_at.iso8601,
        finalized_at: @pay_period.finalized_at&.iso8601,
        run_status: @pay_period.run_status,
        workflow_status: workflow_status(period_end, approved_count, total_count),
        approved_count: approved_count,
        pending_count: total_count - approved_count,
        flagged_count: 0,
        facilitator_pending_shift_count: 0,
        overtime_hours: 0.0,
        payroll_due_date: due_date.strftime("%FT%T%:z"),
      }
    end

    def row_from_snapshot(snapshot)
      data = symbolize_summary(snapshot)
      {
        id: @pay_period.id.to_s,
        slug: @pay_period.slug,
        starts_at: @pay_period.starts_at.iso8601,
        ends_at: @pay_period.ends_at.iso8601,
        finalized_at: @pay_period.finalized_at&.iso8601,
        run_status: @pay_period.run_status,
        workflow_status: data[:workflow_status],
        approved_count: data[:approved_count].to_i,
        pending_count: data[:pending_count].to_i,
        flagged_count: data[:flagged_count].to_i,
        facilitator_pending_shift_count: data[:facilitator_pending_shift_count].to_i,
        overtime_hours: data[:overtime_hours].to_f,
        payroll_due_date: data[:payroll_due_date],
      }
    end

    def symbolize_summary(snapshot)
      data = snapshot.deep_symbolize_keys
      data[:run_status] = @pay_period.run_status
      data[:pay_period_id] ||= @pay_period.id.to_s
      data[:pay_period_slug] ||= @pay_period.slug
      data[:starts_at] ||= @pay_period.starts_at.iso8601
      data[:ends_at] ||= @pay_period.ends_at.iso8601
      data[:finalized_at] = @pay_period.finalized_at&.iso8601
      data
    end

    def facilitator_pending_shift_count
      shifts = @shifts || PayPeriod.shifts_overlapping_period(@pay_period)
        .where(employee_id: employee_ids)
        .includes(calendar_event: [:recurring_patterns, :event_exceptions])
        .to_a
      scoped = shifts.select { |shift| employee_ids.include?(shift.employee_id) }

      @pay_period.shift_occurrences(scoped).count { |occurrence| occurrence.facilitator_approved_at.blank? }
    end

    def sum_hour_totals(hours)
      regular_hours = 0.0
      ot_hours = 0.0
      double_time_hours = 0.0
      company_hours = 0.0
      ihss_hours = 0.0

      hours.each_value do |row|
        regular_hours += row[:regular_hours].to_f
        ot_hours += row[:ot_hours].to_f
        double_time_hours += row[:double_time_hours].to_f
        company_hours += row[:company_hours].to_f
        ihss_hours += row[:ihss_hours].to_f
      end

      {
        regular_hours: regular_hours.round(2),
        ot_hours: ot_hours.round(2),
        double_time_hours: double_time_hours.round(2),
        overtime_hours: (ot_hours + double_time_hours).round(2),
        company_hours: company_hours.round(2),
        ihss_hours: ihss_hours.round(2),
        total_hours: (company_hours + ihss_hours).round(2),
      }
    end

    def exception_counts
      return @exception_counts if @exception_counts
      return {} if employee_ids.empty?

      if @shifts
        return employee_ids.each_with_object({}) do |employee_id, hash|
          employee_shifts = @shifts.select { |shift| shift.employee_id == employee_id }
          data = ShiftExceptions.call(employee_shifts)
          hash[employee_id.to_s] = { exception_count: data[:exception_count] }
        end
      end

      Timesheet
        .where(pay_period_id: @pay_period.id, employee_id: employee_ids)
        .includes(shifts: :calendar_event)
        .each_with_object({}) do |timesheet, hash|
          data = ShiftExceptions.call(timesheet.shifts)
          hash[timesheet.employee_id.to_s] = { exception_count: data[:exception_count] }
        end
    end

    def workflow_status(period_end, approved_count, total_count)
      return "closed" if @pay_period.finalized?
      return "approved" if total_count.positive? && approved_count == total_count

      today = Date.current
      period_start = @pay_period.starts_at.to_date

      return "open" if today < period_start
      return "pending" if today >= period_end

      "current"
    end
  end
end
