# frozen_string_literal: true

module Reports
  module Resources
    class CountDiscrepancies < MedicationsBase
      def self.key
        "count_discrepancies"
      end

      def self.filters
        {
          "date_range" => { label: "Counted between", type: :date_range, default: :previous_month },
          "client_id" => { label: "Client", type: :client },
          "open_only" => { label: "Only unresolved", type: :boolean, default: false },
        }
      end

      def self.columns
        {
          "counted_at" => { label: "Counted", type: :datetime, extractor: ->(line) { line.count.occurred_at } },
          "client_name" => { label: "Client", extractor: ->(line) { line.count.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(line) { line.count.client.number } },
          "medication" => { label: "Medication", extractor: ->(line) { medication_name(line.prescription) } },
          "schedule" => { label: "Schedule", extractor: ->(line) { line.prescription.controlled_schedule&.upcase } },
          "expected" => { label: "Expected", type: :number, extractor: ->(line) { line.expected.to_f } },
          "counted" => { label: "Counted", type: :number, extractor: ->(line) { line.counted.to_f } },
          "difference" => { label: "Difference", type: :number, total: true, extractor: ->(line) { line.discrepancy.to_f } },
          "explanation" => { label: "Explanation", extractor: ->(line) { line.explanation } },
          "counted_by" => { label: "Counted By", extractor: ->(line) { line.count.counted_by&.name } },
          "witness" => { label: "Witness", extractor: ->(line) { line.count.witness&.name } },
          "resolved_at" => { label: "Resolved", type: :datetime, extractor: ->(line) { line.resolved_at } },
          "resolution" => { label: "Resolution", extractor: ->(line) { line.resolution } },
          "incident_report" => { label: "Incident Report", type: :boolean, extractor: ->(line) { line.incident_report_id.present? } },
        }
      end

      def self.policy_scope(user)
        Mar::CountLine.with_discrepancy.joins(:count)
          .where(mar_counts: { client_id: visible_client_ids(user) })
          .includes(prescription: :medication, count: [{ client: :person }, { counted_by: :person }, { witness: :person }])
      end

      def self.apply_filters(relation, filters)
        range_start, range_end = bounds(filters)
        relation = relation.where(mar_counts: { occurred_at: range_start..range_end }).order("mar_counts.occurred_at")
        relation = relation.where(mar_counts: { client_id: filters["client_id"] }) if filters["client_id"]
        relation = relation.where(resolved_at: nil) if filters.fetch("open_only")
        relation
      end
    end
  end
end
