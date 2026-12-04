# frozen_string_literal: true

module Reports
  module Resources
    class CurrentPayRates < PayrollBase
      def self.key
        "current_pay_rates"
      end

      def self.authorized?(user)
        super && Pundit.policy!(user, Employee).index?
      end

      def self.filters
        {
          "status" => {
            label: "Employee status",
            type: :select,
            default: "employed",
            options: -> { Employee.statuses.keys.map { |status| [status, status.humanize] } },
          },
        }
      end

      def self.columns
        {
          "employee_number" => { label: "Employee Number", extractor: ->(employee) { employee.number } },
          "employee_name" => { label: "Employee", extractor: ->(employee) { employee.name } },
          "job_title" => { label: "Job Title", extractor: ->(employee) { employee.job_title&.name } },
          "status" => { label: "Status", extractor: ->(employee) { employee.status&.humanize } },
          "rate_period" => { label: "Rate Period", extractor: ->(employee) { employee.current_pay_rate&.period&.humanize } },
          "rate" => {
            label: "Rate",
            type: :currency,
            extractor: ->(employee) { employee.current_pay_rate&.rate&.to_d },
          },
          "effective_on" => {
            label: "Effective",
            type: :date,
            extractor: ->(employee) { local_date(employee.current_pay_rate&.starts_at) },
          },
          "overtime_policy" => { label: "OT Policy", extractor: ->(employee) { employee.overtime_policy&.humanize } },
        }
      end

      def self.policy_scope(user)
        Pundit.policy_scope!(user, Employee).includes(:person, :current_pay_rate, :job_title)
      end

      def self.apply_filters(relation, filters)
        relation = relation.where(status: filters["status"]) if filters["status"]
        relation.to_a.sort_by { |employee| employee.name.to_s.downcase }
      end
    end
  end
end
