# frozen_string_literal: true

module Reports
  module Resources
    class PrnUsage < MedicationsBase
      def self.key
        "prn_usage"
      end

      def self.filters
        {
          "date_range" => { label: "Given between", type: :date_range, default: :previous_month },
          "client_id" => { label: "Client", type: :client },
        }
      end

      def self.columns
        {
          "occurred_at" => { label: "Given", type: :datetime, extractor: ->(record) { record.occurred_at } },
          "client_name" => { label: "Client", extractor: ->(record) { record.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(record) { record.client.number } },
          "medication" => { label: "Medication", extractor: ->(record) { medication_name(record.prescription) } },
          "dose" => { label: "Dose", extractor: ->(record) { dose_label(record.prescription) } },
          "indication" => { label: "Ordered Indication", extractor: ->(record) { record.prescription.prn_indication } },
          "outcome" => { label: "Outcome", extractor: ->(record) { record.outcome.humanize } },
          "reason" => { label: "Reason Given", extractor: ->(record) { record.prn_reason.presence || record.reason } },
          "administered_by" => { label: "Given By", extractor: ->(record) { record.administered_by&.name } },
          "follow_up_due_at" => { label: "Follow-Up Due", type: :datetime, extractor: ->(record) { record.prn_follow_up_due_at } },
          "followed_up_at" => { label: "Followed Up", type: :datetime, extractor: ->(record) { record.prn_followed_up_at } },
          "follow_up_late" => { label: "Follow-Up Late", type: :boolean, extractor: ->(record) { follow_up_late?(record) } },
          "effectiveness" => { label: "Effectiveness", extractor: ->(record) { record.prn_effectiveness&.humanize } },
          "follow_up_notes" => { label: "Follow-Up Notes", extractor: ->(record) { record.prn_follow_up_notes } },
        }
      end

      def self.follow_up_late?(record)
        return false if record.prn_follow_up_due_at.nil?

        (record.prn_followed_up_at || Time.current) > record.prn_follow_up_due_at
      end

      def self.policy_scope(user)
        Mar::Administration.effective.prn.where(client_id: visible_client_ids(user))
          .includes_board.includes(client: :person)
      end

      def self.apply_filters(relation, filters)
        range_start, range_end = bounds(filters)
        relation = relation.where(occurred_at: range_start..range_end).order(:occurred_at)
        relation = relation.where(client_id: filters["client_id"]) if filters["client_id"]
        relation
      end
    end
  end
end
