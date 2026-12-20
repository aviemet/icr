# frozen_string_literal: true

module Reports
  module Resources
    class EmployeeIdentificationExpiration < PeopleBase
      def self.key
        "employee_identification_expiration"
      end

      def self.self_service?
        true
      end

      def self.filters
        {
          "within_days" => WITHIN_DAYS_FILTER,
          "include_expired" => INCLUDE_EXPIRED_FILTER,
          "id_type" => {
            label: "ID type",
            type: :select,
            default: "drivers_license",
            options: -> { Identification.id_types.keys.map { |id_type| [id_type, id_type.titleize] } },
          },
        }
      end

      def self.columns
        {
          "employee_name" => { label: "Employee", extractor: ->(identification) { identification.identificationable.name } },
          "employee_number" => {
            label: "Employee Number",
            extractor: ->(identification) { identification.identificationable.number },
          },
          "id_type" => { label: "ID Type", extractor: ->(identification) { identification.id_type&.titleize } },
          "issued_on" => { label: "Issued On", type: :date, extractor: ->(identification) { identification.issued_at } },
          "expires_on" => {
            label: "Expires On",
            type: :date,
            extractor: ->(identification) { identification.expires_at },
          },
          "status" => {
            label: "Status",
            extractor: ->(identification) { expiration_status(identification.expires_at) },
          },
        }
      end

      def self.policy_scope(user)
        Identification.where(identificationable_type: "Employee", identificationable_id: employee_scope(user).select(:id))
          .includes(identificationable: :person)
      end

      def self.apply_filters(relation, filters)
        relation = relation.where(id_type: filters["id_type"]) if filters["id_type"]
        expiring_window(relation, :expires_at, filters)
      end
    end
  end
end
