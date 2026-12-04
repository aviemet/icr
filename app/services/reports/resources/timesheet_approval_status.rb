# frozen_string_literal: true

module Reports
  module Resources
    class TimesheetApprovalStatus < PayrollBase
      Row = Data.define(:employee, :shift_count, :reviewed_count, :exception_count, :approved_on) do
        def unreviewed_count
          shift_count - reviewed_count
        end
      end

      def self.key
        "timesheet_approval_status"
      end

      def self.filters
        PAY_PERIOD_FILTER
      end

      def self.columns
        {
          "employee_number" => { label: "Employee Number", extractor: ->(row) { row.employee.number } },
          "employee_name" => { label: "Employee", extractor: ->(row) { row.employee.name } },
          "primary_manager" => { label: "Primary Manager", extractor: ->(row) { row.employee.primary_manager&.name } },
          "shift_count" => { label: "Shifts", type: :number, total: true, extractor: ->(row) { row.shift_count } },
          "reviewed_count" => {
            label: "Facilitator Reviewed",
            type: :number,
            total: true,
            extractor: ->(row) { row.reviewed_count },
          },
          "unreviewed_count" => {
            label: "Awaiting Review",
            type: :number,
            total: true,
            extractor: ->(row) { row.unreviewed_count },
          },
          "exception_count" => {
            label: "Exceptions",
            type: :number,
            total: true,
            extractor: ->(row) { row.exception_count },
          },
          "approved_on" => { label: "Director Approved", type: :date, extractor: ->(row) { row.approved_on } },
        }
      end

      def self.records(user, filters)
        pay_period = filters.fetch("pay_period")
        employee_ids = period_employee_ids(user, pay_period)
        shifts = pay_period.assigned_shifts.where(employee_id: employee_ids)
          .includes(calendar_event: [:recurring_patterns, :event_exceptions])
        occurrences = pay_period.shift_occurrences(shifts).group_by(&:employee_id)
        exceptions = Payroll::PeriodSummary.call(pay_period, employee_ids: employee_ids)[:exception_counts] || {}
        approvals = Timesheet.where(pay_period_id: pay_period.id, employee_id: employee_ids)
          .pluck(:employee_id, :approved_at).to_h

        Employee.where(id: employee_ids).includes(:person, primary_manager: :person)
          .sort_by { |employee| employee.name.to_s.downcase }
          .map do |employee|
            employee_occurrences = occurrences.fetch(employee.id, [])
            Row.new(
              employee: employee,
              shift_count: employee_occurrences.size,
              reviewed_count: employee_occurrences.count(&:facilitator_approved?),
              exception_count: exceptions.dig(employee.id.to_s, :exception_count).to_i,
              approved_on: approvals[employee.id],
            )
          end
      end
    end
  end
end
