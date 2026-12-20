# frozen_string_literal: true

module Reports
  module Resources
    class MedicationAdministrationLog < MedicationsBase
      def self.key
        "medication_administration_log"
      end

      def self.filters
        {
          "date_range" => { label: "Recorded between", type: :date_range, default: :previous_month },
          "client_id" => { label: "Client", type: :client },
          "employee_id" => { label: "Recorded by", type: :employee },
          "include_voided" => { label: "Include voided records", type: :boolean, default: true },
        }
      end

      def self.columns
        {
          "occurred_at" => { label: "Occurred", type: :datetime, extractor: ->(record) { record.occurred_at } },
          "client_name" => { label: "Client", extractor: ->(record) { record.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(record) { record.client.number } },
          "medication" => { label: "Medication", extractor: ->(record) { medication_name(record.prescription) } },
          "dose" => { label: "Dose", extractor: ->(record) { dose_label(record.prescription) } },
          "kind" => { label: "Type", extractor: ->(record) { record.prn? ? "As needed" : "Scheduled" } },
          "due_at" => { label: "Due", type: :datetime, extractor: ->(record) { record.dose&.due_at } },
          "outcome" => { label: "Outcome", extractor: ->(record) { record.outcome.humanize } },
          "late" => { label: "Late", type: :boolean, extractor: ->(record) { record.late? } },
          "mode" => { label: "Mode", extractor: ->(record) { record.administration_mode.humanize } },
          "administered_by" => { label: "Recorded By", extractor: ->(record) { record.administered_by&.name } },
          "witness" => { label: "Witness", extractor: ->(record) { record.witness&.name } },
          "reason" => { label: "Reason", extractor: ->(record) { record.prn_reason.presence || record.reason } },
          "notes" => { label: "Notes", extractor: ->(record) { record.notes } },
          "recorded_at" => { label: "Entered", type: :datetime, extractor: ->(record) { record.created_at } },
          "voided_at" => { label: "Voided", type: :datetime, extractor: ->(record) { record.voided_at } },
          "void_reason" => { label: "Void Reason", extractor: ->(record) { record.void_reason } },
        }
      end

      def self.policy_scope(user)
        Mar::Administration.where(client_id: visible_client_ids(user))
          .includes_board.includes(client: :person)
      end

      def self.apply_filters(relation, filters)
        range_start, range_end = bounds(filters)
        relation = relation.where(occurred_at: range_start..range_end).order(:occurred_at)
        relation = relation.where(client_id: filters["client_id"]) if filters["client_id"]
        relation = relation.where(administered_by_id: filters["employee_id"]) if filters["employee_id"]
        relation = relation.effective unless filters.fetch("include_voided")
        relation
      end
    end
  end
end
