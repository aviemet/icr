# frozen_string_literal: true

module Reports
  module Resources
    class MissedAndLateDoses < MedicationsBase
      Row = Data.define(:dose, :administration, :exception)

      EXCEPTIONS = {
        "missed" => "Missed",
        "late" => "Given late",
        "not_given" => "Not given",
      }.freeze

      def self.key
        "missed_and_late_doses"
      end

      def self.filters
        {
          "date_range" => { label: "Due between", type: :date_range, default: :previous_month },
          "client_id" => { label: "Client", type: :client },
          "exception" => { label: "Exception", type: :select, options: -> { EXCEPTIONS.to_a } },
        }
      end

      def self.columns
        {
          "due_at" => { label: "Due", type: :datetime, extractor: ->(row) { row.dose.due_at } },
          "client_name" => { label: "Client", extractor: ->(row) { row.dose.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(row) { row.dose.client.number } },
          "medication" => { label: "Medication", extractor: ->(row) { medication_name(row.dose.prescription) } },
          "dose" => { label: "Dose", extractor: ->(row) { dose_label(row.dose.prescription) } },
          "exception" => { label: "Exception", extractor: ->(row) { EXCEPTIONS.fetch(row.exception) } },
          "status" => { label: "Status", extractor: ->(row) { row.dose.status.humanize } },
          "recorded_at" => { label: "Recorded", type: :datetime, extractor: ->(row) { row.administration&.occurred_at } },
          "minutes_late" => {
            label: "Minutes After Window",
            type: :number,
            extractor: ->(row) { row.exception == "late" ? minutes_between(row.dose.window_ends_at, row.administration.occurred_at) : nil },
          },
          "recorded_by" => { label: "Recorded By", extractor: ->(row) { row.administration&.administered_by&.name } },
          "reason" => { label: "Reason", extractor: ->(row) { row.administration&.reason } },
          "escalation" => {
            label: "Escalated To",
            extractor: ->(row) { Mar::Dose::ESCALATION_LEVELS.key(row.dose.escalation_level)&.to_s&.humanize },
          },
          "hospitalized" => { label: "Hospitalized", type: :boolean, extractor: ->(row) { row.dose.hospital_visit_id.present? } },
          "reviewed_at" => { label: "Reviewed", type: :datetime, extractor: ->(row) { row.dose.reviewed_at } },
          "review_notes" => { label: "Review Notes", extractor: ->(row) { row.dose.review_notes } },
          "incident_report" => { label: "Incident Report", type: :boolean, extractor: ->(row) { row.dose.incident_report_id.present? } },
        }
      end

      def self.records(user, filters)
        range_start, range_end = bounds(filters)
        relation = Mar::Dose.where(client_id: visible_client_ids(user), due_at: range_start..range_end)
          .where.not(status: :pending)
          .includes_board.includes(client: :person)
          .ordered
        relation = relation.where(client_id: filters["client_id"]) if filters["client_id"]
        rows = relation.filter_map { |dose| row_for(dose) }
        filters["exception"] ? rows.select { |row| row.exception == filters["exception"] } : rows
      end

      def self.row_for(dose)
        administration = dose.current_administration
        exception =
          if dose.missed? then "missed"
          elsif !dose.given? then "not_given"
          elsif administration&.late? then "late"
          end
        exception && Row.new(dose:, administration:, exception:)
      end
    end
  end
end
