# frozen_string_literal: true

module Reports
  module Resources
    class EmployeeCredential < PeopleBase
      def self.key
        "employee_credential"
      end

      def self.self_service?
        true
      end

      def self.columns
        {
          "employee_name" => {
            label: "Employee",
            extractor: ->(record) { record.employee.full_name.presence || record.employee.name },
          },
          "employee_number" => {
            label: "Employee Number",
            extractor: ->(record) { record.employee.number },
          },
          "credential_name" => {
            label: "Credential",
            extractor: ->(record) { record.name },
          },
          "credential_type" => {
            label: "Type",
            extractor: ->(record) { record.credential_type&.humanize },
          },
          "issued_on" => {
            label: "Issued On",
            type: :date,
            extractor: ->(record) { record.issued_on },
          },
          "expires_on" => {
            label: "Expires On",
            type: :date,
            extractor: ->(record) { record.expires_on },
          },
          "status" => {
            label: "Status",
            extractor: ->(record) { expiration_status(record.expires_on) },
          },
        }
      end

      def self.filters
        {
          "within_days" => WITHIN_DAYS_FILTER,
          "include_expired" => INCLUDE_EXPIRED_FILTER,
        }
      end

      def self.policy_scope(user)
        employee_ids = employee_scope(user).select(:id)
        ::Employee::Credential.where(employee_id: employee_ids).includes(employee: :person)
      end

      def self.apply_filters(relation, filters)
        expiring_window(relation, :expires_on, filters)
      end
    end
  end
end
