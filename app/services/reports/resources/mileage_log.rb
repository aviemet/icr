# frozen_string_literal: true

module Reports
  module Resources
    class MileageLog < PayrollBase
      def self.key
        "mileage_log"
      end

      def self.self_service?
        true
      end

      def self.filters
        {
          "date_range" => { label: "Dates", type: :date_range, default: :previous_month },
          "employee_id" => { label: "Employee", type: :employee },
        }
      end

      def self.columns
        {
          "date" => { label: "Date", type: :date, extractor: ->(occurrence) { local_date(occurrence.starts_at) } },
          "employee_number" => { label: "Employee Number", extractor: ->(occurrence) { occurrence.employee&.number } },
          "employee_name" => { label: "Employee", extractor: ->(occurrence) { occurrence.employee&.name } },
          "clients" => { label: "Clients", extractor: ->(occurrence) { client_names(occurrence) } },
          "service_type" => { label: "Service Type", extractor: ->(occurrence) { occurrence.service_type&.name } },
          "mileage" => {
            label: "Miles",
            type: :number,
            total: true,
            extractor: ->(occurrence) { occurrence.mileage },
          },
        }
      end

      def self.records(user, filters)
        visible_employees = visible_employee_ids(user)
        shifts = Shift.assigned
        shifts = shifts.where(employee_id: filters["employee_id"]) if filters["employee_id"]

        ShiftOccurrenceWindow.call(filters.fetch("date_range"), shifts: shifts).select do |occurrence|
          next false unless visible_employees.include?(occurrence.employee_id)

          occurrence.mileage.to_f.positive?
        end
      end
    end
  end
end
