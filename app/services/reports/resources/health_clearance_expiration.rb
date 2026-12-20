# frozen_string_literal: true

module Reports
  module Resources
    class HealthClearanceExpiration < PeopleBase
      def self.key
        "health_clearance_expiration"
      end

      def self.self_service?
        true
      end

      def self.filters
        {
          "within_days" => WITHIN_DAYS_FILTER,
          "include_expired" => INCLUDE_EXPIRED_FILTER,
          "clearance_type" => {
            label: "Clearance type",
            type: :select,
            options: [["tb", "TB"], ["physical", "Physical"], ["other", "Other"]],
          },
        }
      end

      def self.columns
        {
          "employee_name" => { label: "Employee", extractor: ->(clearance) { clearance.employee.name } },
          "employee_number" => { label: "Employee Number", extractor: ->(clearance) { clearance.employee.number } },
          "clearance_type" => {
            label: "Clearance",
            extractor: ->(clearance) { clearance.clearance_type_tb? ? "TB" : clearance.clearance_type.humanize },
          },
          "recorded_status" => { label: "Recorded Status", extractor: ->(clearance) { clearance.status.humanize } },
          "cleared_on" => { label: "Cleared On", type: :date, extractor: ->(clearance) { clearance.cleared_on } },
          "expires_on" => { label: "Expires On", type: :date, extractor: ->(clearance) { clearance.expires_on } },
          "status" => { label: "Status", extractor: ->(clearance) { expiration_status(clearance.expires_on) } },
        }
      end

      def self.policy_scope(user)
        ::Employee::Clearance.where(employee_id: employee_scope(user).select(:id)).includes(employee: :person)
      end

      def self.apply_filters(relation, filters)
        relation = relation.where(clearance_type: filters["clearance_type"]) if filters["clearance_type"]
        expiring_window(relation, :expires_on, filters)
      end
    end
  end
end
