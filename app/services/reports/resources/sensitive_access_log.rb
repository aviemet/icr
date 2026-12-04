# frozen_string_literal: true

module Reports
  module Resources
    class SensitiveAccessLog < AuditBase
      Row = Data.define(:event, :record_label)

      def self.key
        "sensitive_access_log"
      end

      def self.filters
        {
          "date_range" => { label: "Dates", type: :date_range, default: :last_30_days },
          "action" => {
            label: "Action",
            type: :select,
            options: -> { SensitiveAccessEvent::ACTIONS.map { |action| [action, action.humanize] } },
          },
        }
      end

      def self.columns
        {
          "occurred_at" => { label: "When", type: :datetime, extractor: ->(row) { row.event.created_at } },
          "user" => { label: "User", extractor: ->(row) { user_label(row.event.user) } },
          "action" => { label: "Action", extractor: ->(row) { row.event.action.humanize } },
          "record_type" => { label: "Record Type", extractor: ->(row) { row.event.record_type.titleize } },
          "record" => { label: "Record", extractor: ->(row) { row.record_label } },
          "ip" => { label: "IP Address", extractor: ->(row) { row.event.ip } },
          "user_agent" => { label: "User Agent", extractor: ->(row) { row.event.user_agent } },
        }
      end

      def self.records(_user, filters)
        relation = date_window(SensitiveAccessEvent.includes(user: :person), filters)
        relation = relation.where(action: filters["action"]) if filters["action"]
        events = relation.to_a
        labels = record_labels(events)
        events.map { |event| Row.new(event: event, record_label: labels[[event.record_type, event.record_id]]) }
      end

      def self.record_labels(events)
        events.group_by(&:record_type).each_with_object({}) do |(record_type, typed_events), labels|
          model = record_type.safe_constantize
          next unless model && model < ApplicationRecord

          model.where(id: typed_events.map(&:record_id).uniq).find_each do |record|
            labels[[record_type, record.id]] = record_label(record)
          end
        end
      end

      def self.record_label(record)
        return record.report_definition.name if record.is_a?(ReportRequest)
        return record.name if record.respond_to?(:name)

        record.id
      end
    end
  end
end
