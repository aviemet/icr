# frozen_string_literal: true

module Reports
  module Resources
    class IhssHoursByProvider < PayrollBase
      Row = Data.define(:employee, :client, :hours)

      def self.key
        "ihss_hours_by_provider"
      end

      def self.category
        "ihss"
      end

      def self.filters
        PAY_PERIOD_FILTER
      end

      def self.columns
        {
          "employee_number" => { label: "Employee Number", extractor: ->(row) { row.employee.number } },
          "employee_name" => { label: "Provider", extractor: ->(row) { row.employee.name } },
          "client_name" => { label: "Client", extractor: ->(row) { row.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(row) { row.client.number } },
          "ihss_hours" => { label: "IHSS Hours", type: :hours, total: true, extractor: ->(row) { row.hours } },
        }
      end

      def self.records(user, filters)
        pay_period = filters.fetch("pay_period")
        employee_ids = period_employee_ids(user, pay_period)
        hours = Payroll::EmployeePeriodHours.call(pay_period, employee_ids)
        visible_clients = visible_client_ids(user)
        employees = Employee.where(id: employee_ids).includes(:person).index_by { |employee| employee.id.to_s }
        client_ids = hours.values.flat_map { |row| row.fetch(:client_ihss_hours, {}).keys }.uniq
        clients = Client.where(id: client_ids).includes(:person).index_by { |client| client.id.to_s }

        rows = hours.flat_map do |employee_id, row|
          row.fetch(:client_ihss_hours, {}).filter_map do |client_id, client_hours|
            client = clients[client_id.to_s]
            next if client.nil? || client_hours.to_f.zero? || visible_clients.exclude?(client.id)

            Row.new(employee: employees.fetch(employee_id), client: client, hours: client_hours.to_f)
          end
        end
        rows.sort_by { |row| [row.employee.name.to_s.downcase, row.client.name.to_s.downcase] }
      end
    end
  end
end
