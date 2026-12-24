# frozen_string_literal: true

module Reports
  module Resources
    class ServiceNoteDetail < ServiceNoteBase
      Row = Data.define(:occurrence, :client, :note, :service_type_name) do
        def client_name
          return client.name if client

          occurrence.calendar_event.clients.map(&:name).sort.join(", ").presence
        end

        delegate :submitted_late?, to: :note
      end

      def self.key
        "service_note_detail"
      end

      def self.phi?
        true
      end

      def self.filters
        {
          **SHIFT_FILTERS,
          "status" => {
            label: "Note Status",
            type: :select,
            options: [["draft", "Draft"], ["submitted", "Submitted"]],
          },
          "concern_reported" => {
            label: "Concern Reported",
            type: :select,
            options: [["true", "Yes"], ["false", "No"]],
          },
        }
      end

      def self.columns
        {
          **SHIFT_COLUMNS,
          "note_status" => { label: "Note Status", extractor: ->(row) { row.note.status } },
          "submitted_at" => { label: "Submitted", type: :datetime, extractor: ->(row) { row.note.submitted_at } },
          "submitted_late" => {
            label: "Submitted Late",
            type: :boolean,
            extractor: ->(row) { row.submitted_late? },
          },
          "services_provided" => { label: "Services Provided", extractor: ->(row) { row.note.body } },
          "client_response" => { label: "Client Response", extractor: ->(row) { row.note.client_response } },
          "concern_reported" => {
            label: "Concern Reported",
            type: :boolean,
            extractor: ->(row) { row.note.concern_reported? },
          },
          "follow_up_notes" => { label: "Follow-Up Notes", extractor: ->(row) { row.note.follow_up_notes } },
        }
      end

      def self.rows_for_occurrence(occurrence, service_type_name)
        clients_by_id = occurrence.calendar_event.clients.index_by(&:id)
        occurrence.shift_notes.to_a.map { |note|
          Row.new(
            occurrence: occurrence,
            client: clients_by_id[note.client_id],
            note: note,
            service_type_name: service_type_name,
          )
        }
      end

      def self.matches_filters?(row, filters)
        return false if filters["client_id"] && !row_matches_client?(row, filters["client_id"])
        return false if filters["status"].present? && row.note.status != filters["status"].to_s
        return false if filters["concern_reported"].present? && row.note.concern_reported? != (filters["concern_reported"].to_s == "true")

        true
      end

      def self.row_matches_client?(row, client_id)
        return true if row.note.client_id.to_s == client_id.to_s && row.note.client_id.present?
        return false if row.note.client_id.present?

        row.occurrence.note_client_ids.map(&:to_s).include?(client_id.to_s)
      end
    end
  end
end
