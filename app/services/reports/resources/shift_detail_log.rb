# frozen_string_literal: true

module Reports
  module Resources
    class ShiftDetailLog < PayrollBase
      class Row < SimpleDelegator
        attr_reader :service_type_name, :billable

        def initialize(occurrence, rules)
          super(occurrence)
          @service_type_name = rules.name(occurrence)
          @billable = rules.billable?(occurrence)
        end
      end

      def self.key
        "shift_detail_log"
      end

      def self.self_service?
        true
      end

      def self.filters
        SHIFT_FILTERS
      end

      def self.columns
        {
          "date" => { label: "Date", type: :date, extractor: ->(occurrence) { local_date(occurrence.starts_at) } },
          "starts_at" => { label: "Start", type: :datetime, extractor: ->(occurrence) { occurrence.starts_at } },
          "ends_at" => { label: "End", type: :datetime, extractor: ->(occurrence) { occurrence.ends_at } },
          "hours" => {
            label: "Hours",
            type: :hours,
            total: true,
            extractor: ->(occurrence) { occurrence.duration_hours },
          },
          "employee_name" => { label: "Employee", extractor: ->(occurrence) { occurrence.employee&.name } },
          "clients" => { label: "Clients", extractor: ->(occurrence) { client_names(occurrence) } },
          "service_type" => { label: "Service Type", extractor: ->(occurrence) { occurrence.service_type_name } },
          "billable" => {
            label: "Billable",
            type: :boolean,
            extractor: ->(occurrence) { occurrence.billable },
          },
          "ihss" => { label: "IHSS", type: :boolean, extractor: ->(occurrence) { occurrence.ihss == true } },
          "ihss_hours" => { label: "IHSS Hours", type: :hours, extractor: ->(occurrence) { occurrence.ihss_hours } },
          "mileage" => {
            label: "Mileage",
            type: :number,
            total: true,
            extractor: ->(occurrence) { occurrence.mileage },
          },
          "facilitator_reviewed" => {
            label: "Facilitator Reviewed",
            type: :boolean,
            extractor: ->(occurrence) { occurrence.facilitator_approved? },
          },
        }
      end

      def self.records(user, filters)
        rules = service_type_rules(filters)
        visible_occurrences(user, filters).map { |occurrence| Row.new(occurrence, rules) }
      end
    end
  end
end
