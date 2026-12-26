# frozen_string_literal: true

module Payroll
  class ShiftExceptions
    def self.call(shifts)
      new(shifts).call
    end

    def self.counts_by_employee(shifts, employee_ids)
      shifts_by_employee = shifts.group_by(&:employee_id)
      employee_ids.to_h do |employee_id|
        exceptions = new(shifts_by_employee.fetch(employee_id, [])).call
        [employee_id.to_s, exceptions.slice(:exception_count)]
      end
    end

    def initialize(shifts)
      @shifts = shifts.to_a
    end

    def call
      {
        exception_count: (overlapping_shift_ids | clock_issues.keys).size,
        reasons_by_shift_id: reasons_by_shift_id,
      }
    end

    private

    attr_reader :shifts

    def overlapping_shift_ids
      @overlapping_shift_ids ||= begin
        ids = Set.new

        shifts.each_with_index do |shift_a, i|
          shifts[(i + 1)..].each do |shift_b|
            next unless overlap?(shift_a, shift_b)

            ids << shift_a.id << shift_b.id
          end
        end

        ids
      end
    end

    def clock_issues
      @clock_issues ||= shifts.each_with_object({}) do |shift, issues|
        issue = Evv::ClockRequirement.issue_for(shift)
        issues[shift.id] = issue if issue
      end
    end

    def overlap?(shift_a, shift_b)
      return false if shift_a.employee_id.blank? || shift_b.employee_id.blank?
      return false if shift_a.employee_id != shift_b.employee_id

      start_a = shift_a.start_time
      end_a = shift_a.end_time
      start_b = shift_b.start_time
      end_b = shift_b.end_time

      return false if start_a.blank? || end_a.blank? || start_b.blank? || end_b.blank?

      start_a < end_b && end_a > start_b
    end

    def reasons_by_shift_id
      result = Hash.new { |h, k| h[k] = [] }

      overlapping_shift_ids.each do |shift_id|
        shift = shifts.find { |s| s.id == shift_id }
        next unless shift

        overlapping = shifts.select { |s| s.id != shift.id && overlap?(shift, s) }
        overlapping.each do |other|
          result[shift_id.to_s] << I18n.t(
            "payroll.shift_exceptions.overlap",
            time: other.start_time && "#{Formatters.sir_datetime_date(other.start_time)} #{Formatters.sir_time(other.start_time)}",
          )
        end
      end
      clock_issues.each do |shift_id, issue|
        result[shift_id.to_s] << I18n.t("payroll.shift_exceptions.clock_#{issue}")
      end
      result.to_h
    end
  end
end
