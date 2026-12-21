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
        {
          "date_range" => { label: "Dates", type: :date_range, default: :previous_month },
          "client_id" => { label: "Client", type: :client },
          "employee_id" => { label: "Employee", type: :employee },
          "service_type_id" => {
            label: "Service type",
            type: :select,
            options: -> { ServiceType.ordered.pluck(:id, :name) },
          },
        }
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
        visible_clients = visible_client_ids(user)
        visible_employees = visible_employee_ids(user)
        shifts = scoped_shifts(filters, visible_clients:, visible_employees:)
        shifts = shifts.where(employee_id: own_employee_id(user)) if own_scope?(user)

        date_range = filters.fetch("date_range")
        rules = Payroll::ServiceTypeRules.for_range(*ShiftOccurrenceWindow.bounds(date_range))
        occurrences = ShiftOccurrenceWindow.call(date_range, shifts:).select do |occurrence|
          next false if filters["service_type_id"] && occurrence.service_type_id.to_s != filters["service_type_id"]

          true
        end
        occurrences.map { |occurrence| Row.new(occurrence, rules) }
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
    end
  end
end
