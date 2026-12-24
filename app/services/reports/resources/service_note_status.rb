# frozen_string_literal: true

module Reports
  module Resources
    class ServiceNoteStatus < PayrollBase
      Row = Data.define(:occurrence, :client, :note, :service_type_name) do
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
          "client_name" => { label: "Client", extractor: ->(row) { row.client&.name } },
          "service_type" => { label: "Service Type", extractor: ->(row) { row.service_type_name } },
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
