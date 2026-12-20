# frozen_string_literal: true

module Reports
  module Resources
    class OvertimeDetail < PayrollBase
      Row = Data.define(:occurrence, :ot_hours, :double_time_hours)

      def self.key
        "overtime_detail"
      end

      def self.self_service?
        true
      end

      def self.filters
        PAY_PERIOD_FILTER
      end

      def self.columns
        {
          "date" => { label: "Date", type: :date, extractor: ->(row) { local_date(row.occurrence.starts_at) } },
          "employee_name" => { label: "Employee", extractor: ->(row) { row.occurrence.employee&.name } },
          "overtime_policy" => {
            label: "OT Policy",
            extractor: ->(row) { row.occurrence.employee&.overtime_policy&.humanize },
          },
          "clients" => { label: "Clients", extractor: ->(row) { client_names(row.occurrence) } },
          "service_type" => { label: "Service Type", extractor: ->(row) { row.occurrence.service_type&.name } },
          "starts_at" => { label: "Start", type: :datetime, extractor: ->(row) { row.occurrence.starts_at } },
          "ends_at" => { label: "End", type: :datetime, extractor: ->(row) { row.occurrence.ends_at } },
          "shift_hours" => {
            label: "Shift Hours",
            type: :hours,
            total: true,
            extractor: ->(row) { row.occurrence.duration_hours },
          },
          "ot_hours" => { label: "Overtime", type: :hours, total: true, extractor: ->(row) { row.ot_hours } },
          "double_time_hours" => {
            label: "Double Time",
            type: :hours,
            total: true,
            extractor: ->(row) { row.double_time_hours },
          },
        }
      end

      def self.records(user, filters)
        pay_period = filters.fetch("pay_period")
        employee_ids = period_employee_ids(user, pay_period)
        hours = period_hours(pay_period, employee_ids)
        shifts = pay_period.assigned_shifts.where(employee_id: employee_ids).includes(*ShiftOccurrenceWindow::PRELOADS)

        pay_period.shift_occurrences(shifts).filter_map do |occurrence|
          employee_hours = hours[occurrence.employee_id.to_s] || {}
          ot_hours = employee_hours.fetch(:shift_ot_hours, {})[occurrence.id].to_f
          double_time_hours = employee_hours.fetch(:shift_double_time_hours, {})[occurrence.id].to_f
          next if ot_hours.zero? && double_time_hours.zero?

          Row.new(occurrence: occurrence, ot_hours: ot_hours, double_time_hours: double_time_hours)
        end
      end
    end
  end
end
