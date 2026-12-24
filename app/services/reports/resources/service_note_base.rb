# frozen_string_literal: true

module Reports
  module Resources
    class ServiceNoteBase < PayrollBase
      SHIFT_COLUMNS = {
        "date" => { label: "Date", type: :date, extractor: ->(row) { local_date(row.occurrence.starts_at) } },
        "starts_at" => { label: "Start", type: :datetime, extractor: ->(row) { row.occurrence.starts_at } },
        "ends_at" => { label: "End", type: :datetime, extractor: ->(row) { row.occurrence.ends_at } },
        "hours" => {
          label: "Hours",
          type: :hours,
          total: true,
          extractor: ->(row) { row.occurrence.duration_hours },
        },
        "employee_name" => { label: "Employee", extractor: ->(row) { row.occurrence.employee&.name } },
        "client_name" => { label: "Client", extractor: ->(row) { row.client_name } },
        "service_type" => { label: "Service Type", extractor: ->(row) { row.service_type_name } },
      }.freeze

      def self.self_service?
        true
      end

      def self.records(user, filters)
        rules = service_type_rules(filters)
        visible_occurrences(user, filters)
          .flat_map { |occurrence| rows_for_occurrence(occurrence, rules.name(occurrence)) }
          .select { |row| matches_filters?(row, filters) }
      end

      def self.rows_for_occurrence(_occurrence, _service_type_name)
        raise NotImplementedError
      end

      def self.matches_filters?(_row, _filters)
        raise NotImplementedError
      end
    end
  end
end
