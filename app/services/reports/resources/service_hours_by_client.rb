# frozen_string_literal: true

module Reports
  module Resources
    class ServiceHoursByClient < PayrollBase
      Row = Data.define(:client, :service_type, :occurrence_count, :hours, :shared_hours)

      def self.key
        "service_hours_by_client"
      end

      def self.category
        "ihss"
      end

      def self.phi?
        true
      end

      def self.filters
        {
          "date_range" => { label: "Dates", type: :date_range, default: :previous_month },
          "service_type_id" => {
            label: "Service type",
            type: :select,
            options: -> { ServiceType.ordered.pluck(:id, :name) },
          },
        }
      end

      def self.columns
        {
          "client_name" => { label: "Client", extractor: ->(row) { row.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(row) { row.client.number } },
          "regional_center" => { label: "Regional Center", extractor: ->(row) { row.client.referral_label } },
          "uci_number" => { label: "UCI", extractor: ->(row) { row.client.uci_number } },
          "service_type" => { label: "Service Type", extractor: ->(row) { row.service_type&.name } },
          "billable" => { label: "Billable", type: :boolean, extractor: ->(row) { row.service_type&.billable || false } },
          "occurrence_count" => {
            label: "Shifts",
            type: :number,
            total: true,
            extractor: ->(row) { row.occurrence_count },
          },
          "hours" => { label: "Hours", type: :hours, total: true, extractor: ->(row) { row.hours } },
          "shared_hours" => {
            label: "Shared-Shift Hours",
            type: :hours,
            total: true,
            extractor: ->(row) { row.shared_hours },
          },
        }
      end

      def self.records(user, filters)
        visible_clients = visible_client_ids(user)
        occurrences = ShiftOccurrenceWindow.call(filters.fetch("date_range"), shifts: Shift.assigned)
        totals = Hash.new { |hash, key| hash[key] = { count: 0, hours: 0.0, shared: 0.0 } }
        clients = {}
        service_types = {}

        occurrences.each do |occurrence|
          next if filters["service_type_id"] && occurrence.service_type_id.to_s != filters["service_type_id"]

          participants = occurrence.calendar_event.clients
          participants.each do |client|
            next unless visible_clients.include?(client.id)

            clients[client.id] = client
            service_types[occurrence.service_type_id] = occurrence.service_type
            entry = totals[[client.id, occurrence.service_type_id]]
            entry[:count] += 1
            entry[:hours] += occurrence.duration_hours
            entry[:shared] += occurrence.duration_hours if participants.size > 1
          end
        end

        rows = totals.map do |(client_id, service_type_id), entry|
          Row.new(
            client: clients.fetch(client_id),
            service_type: service_types[service_type_id],
            occurrence_count: entry[:count],
            hours: entry[:hours].round(2),
            shared_hours: entry[:shared].round(2),
          )
        end
        rows.sort_by { |row| [row.client.name.to_s.downcase, row.service_type&.name.to_s] }
      end
    end
  end
end
