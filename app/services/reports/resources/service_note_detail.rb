# frozen_string_literal: true

module Reports
  module Resources
    class ServiceNoteDetail < PayrollBase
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

      def self.self_service?
        true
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
          "date" => { label: "Date", type: :date, extractor: ->(row) { local_date(row.occurrence.starts_at) } },
          "starts_at" => { label: "Start", type: :datetime, extractor: ->(row) { row.occurrence.starts_at } },
          "ends_at" => { label: "End", type: :datetime, extractor: ->(row) { row.occurrence.ends_at } },
          "hours" => {
            label: "Hours",
            type: :hours,
            total: true,
            extractor: ->(row) { row.occurrence.duration_hours },
          },
          "employee_name" => { label: "Employee", extractor: ->(row) { row.occurrence.employee&.name } },
          "client_name" => { label: "Client", extractor: ->(row) { row.client_name } },
          "service_type" => { label: "Service Type", extractor: ->(row) { row.service_type_name } },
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

      def self.records(user, filters)
        shifts = visible_shifts(user, filters)
        date_range = filters.fetch("date_range")
        rules = Payroll::ServiceTypeRules.for_range(*ShiftOccurrenceWindow.bounds(date_range))
        occurrences = ShiftOccurrenceWindow.call(date_range, shifts:)
        rows = occurrences.flat_map { |occurrence| rows_for_occurrence(occurrence, rules, filters) }
        rows.select { |row| matches_filters?(row, filters) }
      end

      def self.rows_for_occurrence(occurrence, rules, filters)
        return [] if filters["service_type_id"] && occurrence.service_type_id.to_s != filters["service_type_id"]

        service_type_name = rules.name(occurrence)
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
