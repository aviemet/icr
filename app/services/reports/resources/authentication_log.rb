# frozen_string_literal: true

module Reports
  module Resources
    class AuthenticationLog < AuditBase
      def self.key
        "authentication_log"
      end

      def self.filters
        {
          "date_range" => { label: "Dates", type: :date_range, default: :last_30_days },
          "event" => {
            label: "Event",
            type: :select,
            options: -> { AuthenticationEvent::EVENTS.map { |event| [event, event.humanize] } },
          },
        }
      end

      def self.columns
        {
          "occurred_at" => { label: "When", type: :datetime, extractor: ->(event) { event.created_at } },
          "user" => { label: "User", extractor: ->(event) { user_label(event.user) } },
          "email" => { label: "Email", extractor: ->(event) { event.user.email } },
          "event" => { label: "Event", extractor: ->(event) { event.event.humanize } },
          "ip" => { label: "IP Address", extractor: ->(event) { event.ip } },
          "user_agent" => { label: "User Agent", extractor: ->(event) { event.user_agent } },
        }
      end

      def self.policy_scope(_user)
        AuthenticationEvent.includes(user: :person)
      end

      def self.apply_filters(relation, filters)
        relation = date_window(relation, filters)
        relation = relation.where(event: filters["event"]) if filters["event"]
        relation
      end
    end
  end
end
