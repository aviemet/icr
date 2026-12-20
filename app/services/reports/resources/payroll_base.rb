# frozen_string_literal: true

module Reports
  module Resources
    class PayrollBase < Base
      PAY_PERIOD_FILTER = { "pay_period" => { label: "Pay period", type: :pay_period } }.freeze

      def self.category
        "payroll"
      end

      def self.authorized?(user)
        Pundit.policy!(user, Timesheet).index?
      end

      def self.visible_employee_ids(user)
        return Set[own_employee_id(user)] if own_scope?(user)

        Pundit.policy_scope!(user, Employee).pluck(:id).to_set
      end

      def self.visible_client_ids(user)
        Pundit.policy_scope!(user, Client).pluck(:id).to_set
      end

      def self.period_employee_ids(user, pay_period)
        visible = visible_employee_ids(user)
        pay_period.employee_ids.select { |employee_id| visible.include?(employee_id) }
      end

      def self.period_hours(pay_period, employee_ids)
        if Payroll::SnapshotHours.ready?(pay_period)
          Payroll::SnapshotHours.call(pay_period, employee_ids: employee_ids)
        else
          Payroll::EmployeePeriodHours.call(pay_period, employee_ids)
        end
      end

      def self.client_names(occurrence)
        occurrence.calendar_event.clients.map(&:name).sort.join(", ")
      end
    end
  end
end
