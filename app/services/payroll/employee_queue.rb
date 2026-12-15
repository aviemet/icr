# frozen_string_literal: true

module Payroll
  class EmployeeQueue
    def self.call(period:, employees:, total_count:, pagination:, exception_counts: nil, hours: nil, occurrences: nil)
      new(
        period: period,
        employees: employees,
        total_count: total_count,
        pagination: pagination,
        exception_counts: exception_counts,
        hours: hours,
        occurrences: occurrences,
      ).call
    end

    def initialize(period:, employees:, total_count:, pagination:, exception_counts: nil, hours: nil, occurrences: nil)
      @period = period
      @employees = employees
      @total_count = total_count
      @pagination = pagination
      @exception_counts = exception_counts
      @hours = hours
      @occurrences = occurrences
    end

    def call
      page_employees = @employees.load
      page_employee_ids = page_employees.map(&:id)
      employee_hours = hours_for(page_employee_ids)
      page_timesheets = Timesheet.where(pay_period_id: @period.id, employee_id: page_employee_ids)
        .pluck(:employee_id, :id, :approved_at)
      period_exceptions = @exception_counts || {}
      page_occurrences = occurrences_for(page_employee_ids)
      facilitator_progress = facilitator_progress_for(page_occurrences)
      timesheet_ids = page_timesheets.map { |_employee_id, timesheet_id, _approved_at| timesheet_id }

      {
        timesheet_ids_by_employee: page_timesheets.to_h { |employee_id, timesheet_id, _approved_at|
          [employee_id.to_s, timesheet_id]
        },
        approved_at_by_employee: page_timesheets.each_with_object({}) do |(employee_id, _timesheet_id, approved_at), hash|
          next if approved_at.blank?

          hash[employee_id.to_s] = approved_at.iso8601
        end,
        facilitator_shift_count_by_employee: facilitator_progress.transform_values { |row| row[:total] },
        facilitator_reviewed_shift_count_by_employee: facilitator_progress.transform_values { |row| row[:reviewed] },
        unreviewed_shifts_by_timesheet: unreviewed_shifts_for(timesheet_ids, page_occurrences),
        employee_exceptions: page_employee_ids.each_with_object({}) do |employee_id, hash|
          key = employee_id.to_s
          hash[key] = period_exceptions[key] if period_exceptions[key]
        end,
        employees: page_employees.render(:index),
        employee_hours: employee_hours,
        pagination: {
          count: @total_count,
          **(@pagination || {}),
        },
      }
    end

    private

    def hours_for(page_employee_ids)
      return EmployeePeriodHours.call(@period, page_employee_ids) if @hours.nil?

      page_employee_ids.each_with_object({}) do |employee_id, hash|
        row = @hours[employee_id.to_s] || @hours[employee_id]
        hash[employee_id.to_s] = row if row
      end
    end

    def occurrences_for(employee_ids)
      return @occurrences.select { |occurrence| employee_ids.include?(occurrence.employee_id) } if @occurrences
      return [] if employee_ids.empty?

      base_shifts = PayPeriod.shifts_overlapping_period(@period)
        .where(employee_id: employee_ids)
        .includes(calendar_event: [:recurring_patterns, :event_exceptions, { clients: :person }])
        .to_a

      @period.shift_occurrences(base_shifts)
    end

    def facilitator_progress_for(occurrences)
      occurrences.each_with_object({}) do |occurrence, hash|
        key = occurrence.employee_id.to_s
        entry = hash[key] ||= { total: 0, reviewed: 0 }
        entry[:total] += 1
        entry[:reviewed] += 1 if occurrence.facilitator_approved?
      end
    end

    def unreviewed_shifts_for(timesheet_ids, occurrences)
      return {} if timesheet_ids.empty?

      Timesheet.where(id: timesheet_ids).each_with_object({}) do |timesheet, hash|
        employee_occurrences = occurrences.select { |occurrence| occurrence.employee_id == timesheet.employee_id }
        rows = UnreviewedShifts.call(timesheet, occurrences: employee_occurrences)
        next if rows.empty?

        hash[timesheet.id.to_s] = rows
      end
    end
  end
end
