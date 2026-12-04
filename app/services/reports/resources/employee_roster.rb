# frozen_string_literal: true

module Reports
  module Resources
    class EmployeeRoster < PeopleBase
      def self.key
        "employee_roster"
      end

      def self.filters
        {
          "status" => {
            label: "Status",
            type: :select,
            default: "employed",
            options: -> { Employee::WORKFORCE_STATUSES.map { |status| [status, status.humanize] } },
          },
        }
      end

      def self.columns
        {
          "employee_number" => { label: "Employee Number", extractor: ->(employee) { employee.number } },
          "employee_name" => { label: "Employee", extractor: ->(employee) { employee.name } },
          "job_title" => { label: "Job Title", extractor: ->(employee) { employee.job_title&.name } },
          "department" => { label: "Department", extractor: ->(employee) { employee.job_title&.department&.name } },
          "status" => { label: "Status", extractor: ->(employee) { employee.status&.humanize } },
          "hired_on" => { label: "Hire Date", type: :date, extractor: ->(employee) { employee.active_at } },
          "separated_on" => {
            label: "Separation Date",
            type: :date,
            extractor: ->(employee) { local_date(employee.inactive_at) },
          },
          "overtime_policy" => { label: "OT Policy", extractor: ->(employee) { employee.overtime_policy&.humanize } },
          "primary_manager" => { label: "Primary Manager", extractor: ->(employee) { employee.primary_manager&.name } },
          "phone" => { label: "Phone", extractor: ->(employee) { contact_phone(employee.contact) } },
          "email" => {
            label: "Email",
            extractor: ->(employee) { contact_email(employee.contact) || employee.person.user&.email },
          },
          "preferred_language" => { label: "Language", extractor: ->(employee) { employee.preferred_language } },
        }
      end

      def self.policy_scope(user)
        employee_scope(user).workforce.includes(
          job_title: :department,
          primary_manager: :person,
          person: [:user, { contact: [:phones, :emails] }],
        )
      end

      def self.apply_filters(relation, filters)
        relation = relation.where(status: filters["status"]) if filters["status"]
        sort_by_name(relation.to_a) { |employee| employee }
      end
    end
  end
end
