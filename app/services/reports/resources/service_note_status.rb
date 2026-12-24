# frozen_string_literal: true

module Reports
  module Resources
    class ServiceNoteStatus < ServiceNoteBase
      Row = Data.define(:occurrence, :client, :note, :service_type_name) do
        def client_name
          client&.name
        end

        def note_status
          return "missing" if note.nil?

          note.status
        end

        def submitted_late?
          note&.submitted_late? || false
        end

        def requires_notes?
          occurrence.service_type&.requires_notes? || false
        end

        def concern_reported?
          note&.concern_reported? || false
        end
      end

      def self.key
        "service_note_status"
      end

      def self.filters
        {
          **SHIFT_FILTERS,
          "status" => {
            label: "Note Status",
            type: :select,
            options: [["missing", "Missing"], ["draft", "Draft"], ["submitted", "Submitted"]],
          },
          "requires_notes" => {
            label: "Requires Notes",
            type: :select,
            options: [["true", "Yes"], ["false", "No"]],
          },
          "late_only" => { label: "Only late submissions", type: :boolean, default: false },
        }
      end

      def self.columns
        {
          **SHIFT_COLUMNS,
          "requires_notes" => {
            label: "Requires Notes",
            type: :boolean,
            extractor: ->(row) { row.requires_notes? },
          },
          "note_status" => { label: "Note Status", extractor: ->(row) { row.note_status } },
          "submitted_at" => { label: "Submitted", type: :datetime, extractor: ->(row) { row.note&.submitted_at } },
          "submitted_late" => {
            label: "Submitted Late",
            type: :boolean,
            extractor: ->(row) { row.submitted_late? },
          },
          "concern_reported" => {
            label: "Concern Reported",
            type: :boolean,
            extractor: ->(row) { row.concern_reported? },
          },
          "facilitator_reviewed" => {
            label: "Facilitator Reviewed",
            type: :boolean,
            extractor: ->(row) { row.occurrence.facilitator_approved? },
          },
        }
      end

      def self.rows_for_occurrence(occurrence, service_type_name)
        client_ids = occurrence.note_client_ids
        return [Row.new(occurrence: occurrence, client: nil, note: occurrence.note_for(nil), service_type_name: service_type_name)] if client_ids.empty?

        clients_by_id = occurrence.calendar_event.clients.index_by(&:id)
        client_ids.map { |client_id|
          Row.new(
            occurrence: occurrence,
            client: clients_by_id[client_id],
            note: occurrence.note_for(client_id),
            service_type_name: service_type_name,
          )
        }
      end

      def self.matches_filters?(row, filters)
        return false if filters["client_id"] && row.client&.id.to_s != filters["client_id"].to_s
        return false if filters["status"].present? && row.note_status != filters["status"].to_s
        return false if filters["requires_notes"].present? && row.requires_notes? != (filters["requires_notes"].to_s == "true")
        return false if filters["late_only"] && !row.submitted_late?

        true
      end
    end
  end
end
