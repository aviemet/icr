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

      def self.scoped_shifts(filters, visible_clients:, visible_employees:)
        shifts = Shift.left_joins(calendar_event: :clients)
        employee_ids = visible_employees.to_a
        employee_ids &= [filters["employee_id"]] if filters["employee_id"]
        client_ids = visible_clients.to_a
        client_ids &= [filters["client_id"]] if filters["client_id"]

        shifts.where(
          "(clients.id IS NULL AND shifts.employee_id IN (:employee_ids)) OR clients.id IN (:client_ids)",
          employee_ids: employee_ids.presence || [nil],
          client_ids: client_ids.presence || [nil],
        ).distinct
      end

      def self.visible_shifts(user, filters)
        return own_shifts(user, filters) if own_scope?(user)

        scoped_shifts(
          filters,
          visible_clients: visible_client_ids(user),
          visible_employees: visible_employee_ids(user),
        )
      end

      def self.own_shifts(user, filters)
        shifts = Shift.left_joins(calendar_event: :clients)
          .where(employee_id: own_employee_id(user)).distinct
        shifts = shifts.where(employee_id: filters["employee_id"]) if filters["employee_id"]
        shifts = shifts.where(clients: { id: filters["client_id"] }) if filters["client_id"]
        shifts
      end
    end
  end
end
