# frozen_string_literal: true

module Reports
  module Resources
    class PayrollHoursSummary < PayrollBase
      Row = Data.define(:employee, :hours, :approved_on, :finalized) do
        def hour(key)
          hours[key].to_f
        end

        def total_hours
          %i[regular_hours ot_hours double_time_hours pto_hours sick_hours holiday_hours].sum { |key| hour(key) }
        end
      end

      def self.key
        "payroll_hours_summary"
      end

      def self.self_service?
        true
      end

      def self.filters
        PAY_PERIOD_FILTER
      end

      def self.columns
        {
          "employee_number" => { label: "Employee Number", extractor: ->(row) { row.employee.number } },
          "employee_name" => { label: "Employee", extractor: ->(row) { row.employee.name } },
          "overtime_policy" => { label: "OT Policy", extractor: ->(row) { row.employee.overtime_policy&.humanize } },
          "regular_hours" => hours_column("Regular", :regular_hours),
          "ot_hours" => hours_column("Overtime", :ot_hours),
          "double_time_hours" => hours_column("Double Time", :double_time_hours),
          "pto_hours" => hours_column("PTO", :pto_hours),
          "sick_hours" => hours_column("Sick", :sick_hours),
          "holiday_hours" => hours_column("Holiday", :holiday_hours),
          "total_hours" => { label: "Total", type: :hours, total: true, extractor: ->(row) { row.total_hours } },
          "ihss_hours" => hours_column("IHSS", :ihss_hours),
          "company_hours" => hours_column("Company", :company_hours),
          "approved_on" => { label: "Director Approved", type: :date, extractor: ->(row) { row.approved_on } },
          "period_finalized" => { label: "Period Finalized", type: :boolean, extractor: ->(row) { row.finalized } },
        }
      end

      def self.hours_column(label, key)
        { label: label, type: :hours, total: true, extractor: ->(row) { row.hour(key) } }
      end

      def self.records(user, filters)
        pay_period = filters.fetch("pay_period")
        employee_ids = period_employee_ids(user, pay_period)
        hours = period_hours(pay_period, employee_ids)
        approvals = Timesheet.where(pay_period_id: pay_period.id, employee_id: employee_ids)
          .pluck(:employee_id, :approved_at).to_h

        Employee.where(id: employee_ids).includes(:person).sort_by { |employee| employee.name.to_s.downcase }.map do |employee|
          Row.new(
            employee: employee,
            hours: hours[employee.id.to_s] || {},
            approved_on: approvals[employee.id],
            finalized: pay_period.finalized?,
          )
        end
      end
    end
  end
end
