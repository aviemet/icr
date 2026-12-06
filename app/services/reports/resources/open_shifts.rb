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
          "date" => { label: "Date", type: :date, extractor: ->(gap) { local_date(gap.starts_at) } },
          "starts_at" => { label: "Start", type: :datetime, extractor: ->(gap) { gap.starts_at } },
          "ends_at" => { label: "End", type: :datetime, extractor: ->(gap) { gap.ends_at } },
          "hours" => {
            label: "Hours",
            type: :hours,
            total: true,
            extractor: ->(gap) { gap.duration_hours },
          },
          "client" => { label: "Client", extractor: ->(gap) { gap.client.name } },
          "facilitator" => { label: "Facilitator", extractor: ->(gap) { gap.client.current_manager&.name.to_s } },
        }
      end

      def self.records(user, filters)
        range_start, range_end = ShiftOccurrenceWindow.bounds(filters.fetch("date_range"))
        clients = Pundit.policy_scope!(user, Client).includes(:person)
        clients = clients.where(id: filters["client_id"]) if filters["client_id"]

        Clients::CoverageGaps.call(clients: clients.to_a, range_start: range_start, range_end: range_end)
          .sort_by(&:starts_at)
      end
    end
  end
end
