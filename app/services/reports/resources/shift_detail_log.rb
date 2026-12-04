# frozen_string_literal: true

module Reports
  module Resources
    class ShiftDetailLog < PayrollBase
      def self.key
        "shift_detail_log"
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
          "service_type" => { label: "Service Type", extractor: ->(occurrence) { occurrence.service_type&.name } },
          "billable" => {
            label: "Billable",
            type: :boolean,
            extractor: ->(occurrence) { occurrence.service_type&.billable || false },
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

        ShiftOccurrenceWindow.call(filters.fetch("date_range"), shifts: scoped_shifts(filters)).select do |occurrence|
          next false if filters["service_type_id"] && occurrence.service_type_id.to_s != filters["service_type_id"]

          client_ids = occurrence.calendar_event.clients.map(&:id)
          next false if filters["client_id"] && client_ids.map(&:to_s).exclude?(filters["client_id"])

          client_ids.any? { |client_id| visible_clients.include?(client_id) } ||
            (client_ids.empty? && visible_employees.include?(occurrence.employee_id))
        end
      end

      def self.scoped_shifts(filters)
        shifts = Shift.all
        shifts = shifts.where(employee_id: filters["employee_id"]) if filters["employee_id"]
        shifts
      end
    end
  end
end
