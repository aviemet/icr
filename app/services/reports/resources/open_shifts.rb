# frozen_string_literal: true

module Reports
  module Resources
    class OpenShifts < PayrollBase
      def self.key
        "open_shifts"
      end

      def self.authorized?(user)
        Pundit.policy!(user, Client).index?
      end

      def self.filters
        {
          "date_range" => { label: "Dates", type: :date_range, default: :next_14_days },
          "client_id" => { label: "Client", type: :client },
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
          "clients" => { label: "Clients", extractor: ->(occurrence) { client_names(occurrence) } },
          "facilitator" => {
            label: "Facilitator",
            extractor: ->(occurrence) {
              occurrence.calendar_event.clients.filter_map { |client| client.current_manager&.name }.uniq.join(", ")
            },
          },
          "service_type" => { label: "Service Type", extractor: ->(occurrence) { occurrence.service_type&.name } },
        }
      end

      def self.records(user, filters)
        visible_clients = visible_client_ids(user)

        ShiftOccurrenceWindow.call(filters.fetch("date_range"), shifts: Shift.open).select do |occurrence|
          client_ids = occurrence.calendar_event.clients.map(&:id)
          next false if filters["client_id"] && client_ids.map(&:to_s).exclude?(filters["client_id"])

          client_ids.any? { |client_id| visible_clients.include?(client_id) }
        end
      end
    end
  end
end
