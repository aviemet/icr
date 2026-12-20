# frozen_string_literal: true

module Reports
  module Resources
    class MedicationNotifications < MedicationsBase
      KINDS = {
        "mar_due" => "Dose due",
        "mar_overdue" => "Dose overdue",
        "mar_missed" => "Dose missed",
        "mar_discrepancy" => "Count discrepancy",
        "mar_prn_follow_up" => "As-needed follow-up",
        "mar_low_supply" => "Low supply",
      }.freeze

      def self.key
        "medication_notifications"
      end

      def self.filters
        {
          "date_range" => { label: "Sent between", type: :date_range, default: :previous_month },
          "kind" => { label: "Type", type: :select, options: -> { KINDS.to_a } },
          "unacknowledged_only" => { label: "Only unacknowledged", type: :boolean, default: false },
        }
      end

      def self.columns
        {
          "created_at" => { label: "Sent", type: :datetime, extractor: ->(notification) { notification.created_at } },
          "kind" => { label: "Type", extractor: ->(notification) { KINDS.fetch(notification.kind, notification.kind) } },
          "severity" => { label: "Severity", extractor: ->(notification) { notification.severity.humanize } },
          "escalation_level" => {
            label: "Escalation",
            extractor: ->(notification) { Mar::Dose::ESCALATION_LEVELS.key(notification.escalation_level)&.to_s&.humanize },
          },
          "recipient" => { label: "Recipient", extractor: ->(notification) { recipient_label(notification.user) } },
          "title" => { label: "Title", extractor: ->(notification) { notification.title } },
          "emailed_at" => { label: "Emailed", type: :datetime, extractor: ->(notification) { notification.emailed_at } },
          "read_at" => { label: "Read", type: :datetime, extractor: ->(notification) { notification.read_at } },
          "acknowledged_at" => { label: "Acknowledged", type: :datetime, extractor: ->(notification) { notification.acknowledged_at } },
          "minutes_to_acknowledge" => {
            label: "Minutes to Acknowledge",
            type: :number,
            extractor: ->(notification) { minutes_between(notification.created_at, notification.acknowledged_at) },
          },
        }
      end

      def self.recipient_label(user)
        user.person&.name.presence || user.email
      end

      def self.records(user, filters)
        range_start, range_end = bounds(filters)
        relation = Notification.where(kind: KINDS.keys, created_at: range_start..range_end)
          .includes(:subject, user: :person)
          .order(:created_at)
        relation = relation.where(kind: filters["kind"]) if filters["kind"]
        relation = relation.unacknowledged if filters.fetch("unacknowledged_only")
        client_ids = visible_client_ids(user).pluck(:id).to_set
        relation.select { |notification| client_ids.include?(subject_client_id(notification)) }
      end

      def self.subject_client_id(notification)
        subject = notification.subject
        case subject
        when Mar::CountLine then subject.count.client_id
        when nil then nil
        else subject.try(:client_id)
        end
      end
    end
  end
end
