# frozen_string_literal: true

module Alerts
  module Sources
    class DueTrainings
      WINDOW_DAYS = 7

      def self.call(user)
        new(user).call
      end

      def initialize(user)
        @user = user
      end

      def call
        employee = user&.person&.employee
        return [] unless employee

        own_alerts(employee) + managed_alerts(employee)
      end

      private

      attr_reader :user

      def cutoff_date
        Date.current + WINDOW_DAYS
      end

      def own_alerts(employee)
        assignments = Employee::EmployeesTraining
          .incomplete
          .where(employee_id: employee.id)
          .where(due_on: ..cutoff_date)
          .includes(:training)
          .order(:due_on)
          .limit(50)

        assignments.map do |assignment|
          overdue = assignment.due_on < Date.current
          message_key = overdue ? "alerts.trainings.self_overdue" : "alerts.trainings.self_due_soon"
          Alerts::Alert.new(
            key: "training_due_self_#{assignment.id}",
            severity: "warning",
            message: I18n.t(
              message_key,
              training: assignment.training.name,
              due_on: Formatters.day(assignment.due_on),
            ),
            href: Rails.application.routes.url_helpers.employee_path(employee, tab: "trainings"),
          )
        end
      end

      def managed_alerts(manager)
        managed_employee_ids = manager
          .managed_employees_managers
          .where("starts_at <= ? AND (ends_at IS NULL OR ends_at >= ?)", Date.current, Date.current)
          .where.not(employee_id: manager.id)
          .select(:employee_id)

        assignments = Employee::EmployeesTraining
          .incomplete
          .where(employee_id: managed_employee_ids)
          .where(due_on: ..cutoff_date)
          .includes(:training, employee: :person)
          .order(:due_on)
          .limit(50)

        assignments.map do |assignment|
          overdue = assignment.due_on < Date.current
          message_key = overdue ? "alerts.trainings.managed_overdue" : "alerts.trainings.managed_due_soon"
          Alerts::Alert.new(
            key: "training_due_managed_#{assignment.id}",
            severity: "warning",
            message: I18n.t(
              message_key,
              employee: assignment.employee.name,
              training: assignment.training.name,
              due_on: Formatters.day(assignment.due_on),
            ),
            href: Rails.application.routes.url_helpers.employee_path(assignment.employee, tab: "trainings"),
          )
        end
      end
    end
  end
end
