# frozen_string_literal: true

module Reports
  module Resources
    class TrainingCompletion < PeopleBase
      STATUSES = [["completed", "Completed"], ["in_progress", "In progress"], ["not_started", "Not started"]].freeze

      def self.key
        "training_completion"
      end

      def self.filters
        {
          "training_id" => {
            label: "Training",
            type: :select,
            options: -> { ::Employee::Training.order(:name).pluck(:id, :name) },
          },
          "status" => { label: "Status", type: :select, options: STATUSES },
        }
      end

      def self.columns
        {
          "employee_name" => { label: "Employee", extractor: ->(assignment) { assignment.employee.name } },
          "employee_number" => { label: "Employee Number", extractor: ->(assignment) { assignment.employee.number } },
          "training" => { label: "Training", extractor: ->(assignment) { assignment.training.name } },
          "status" => { label: "Status", extractor: ->(assignment) { assignment.status.to_s.humanize } },
          "started_on" => {
            label: "Started",
            type: :date,
            extractor: ->(assignment) { local_date(assignment.started_at) },
          },
          "completed_on" => {
            label: "Completed",
            type: :date,
            extractor: ->(assignment) { local_date(assignment.completed_at) },
          },
        }
      end

      def self.policy_scope(user)
        ::Employee::EmployeesTraining.where(employee_id: employee_scope(user).actively_employed.select(:id))
          .includes(:training, employee: :person)
      end

      def self.apply_filters(relation, filters)
        relation = relation.where(training_id: filters["training_id"]) if filters["training_id"]
        relation = case filters["status"]
                   when "completed" then relation.where.not(completed_at: nil)
                   when "in_progress" then relation.where(completed_at: nil).where.not(started_at: nil)
                   when "not_started" then relation.where(completed_at: nil, started_at: nil)
                   else relation
                   end
        relation.to_a.sort_by { |assignment| [assignment.employee.name.to_s.downcase, assignment.training.name.to_s] }
      end
    end
  end
end
