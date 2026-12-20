# frozen_string_literal: true

module Reports
  module Resources
    class RequirementCompliance < PeopleBase
      Row = Data.define(:employee, :requirement) do
        def unmet_items
          requirement.items.select { |item| item.status == "unmet" }.map(&:name).join(", ")
        end
      end

      def self.key
        "requirement_compliance"
      end

      def self.self_service?
        true
      end

      def self.filters
        {
          "enforcement" => {
            label: "Enforcement",
            type: :select,
            options: -> { Requirement::Requirement.enforcements.keys.map { |value| [value, value.humanize] } },
          },
          "unmet_only" => { label: "Only unmet requirements", type: :boolean, default: true },
        }
      end

      def self.columns
        {
          "employee_name" => { label: "Employee", extractor: ->(row) { row.employee.name } },
          "employee_number" => { label: "Employee Number", extractor: ->(row) { row.employee.number } },
          "job_title" => { label: "Job Title", extractor: ->(row) { row.employee.job_title&.name } },
          "requirement" => { label: "Requirement", extractor: ->(row) { row.requirement.name } },
          "requirement_type" => { label: "Type", extractor: ->(row) { row.requirement.type_name } },
          "scope" => { label: "Applies To", extractor: ->(row) { row.requirement.scope_label } },
          "enforcement" => { label: "Enforcement", extractor: ->(row) { row.requirement.enforcement.to_s.humanize } },
          "status" => { label: "Status", extractor: ->(row) { row.requirement.status.to_s.humanize } },
          "unmet_items" => { label: "Missing Items", extractor: ->(row) { row.unmet_items } },
        }
      end

      def self.records(user, filters)
        employees = employee_scope(user).actively_employed.includes(:person, :job_title).to_a
        rows = employees.flat_map do |employee|
          Requirement::FulfillmentForEmployee.call(employee).requirements.filter_map do |requirement|
            next if filters["enforcement"] && requirement.enforcement.to_s != filters["enforcement"]
            next if filters.fetch("unmet_only") && requirement.status != "unmet"

            Row.new(employee: employee, requirement: requirement)
          end
        end
        rows.sort_by { |row| [row.employee.name.to_s.downcase, row.requirement.name.to_s.downcase] }
      end
    end
  end
end
