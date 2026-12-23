# frozen_string_literal: true

module Reports
  module Resources
    class IncidentLog < Base
      NOTIFICATION_HOURS = 24

      def self.key
        "incident_log"
      end

      def self.category
        "incidents"
      end

      def self.phi?
        true
      end

      def self.authorized?(user)
        Pundit.policy!(user, IncidentReport).index?
      end

      def self.filters
        {
          "date_range" => { label: "Occurred between", type: :date_range, default: :previous_month },
          "client_id" => { label: "Client", type: :client },
          "category_id" => {
            label: "Category",
            type: :select,
            options: -> { Category.type("IncidentReport").order(:name).map { |category| [category.id, category_label(category)] } },
          },
          "report_type" => {
            label: "Report Type",
            type: :select,
            options: -> { [["sir", "SIR"], ["fir", "FIR"]] },
          },
          "late_only" => { label: "Only late notifications", type: :boolean, default: false },
        }
      end

      def self.columns
        {
          "report_type" => { label: "Type", extractor: ->(report) { report.report_type.upcase } },
          "occurred_at" => { label: "Occurred", type: :datetime, extractor: ->(report) { report.occurred_at } },
          "client_name" => { label: "Client", extractor: ->(report) { report.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(report) { report.client.number } },
          "category" => { label: "Category", extractor: ->(report) { category_label(report.category) } },
          "location" => { label: "Location", extractor: ->(report) { report.location } },
          "description" => { label: "Description", extractor: ->(report) { report.description } },
          "reported_by" => { label: "Reported By", extractor: ->(report) { report.reported_by&.name } },
          "reported_to" => { label: "Reported To", extractor: ->(report) { report.reported_to&.name } },
          "reported_at" => { label: "Reported", type: :datetime, extractor: ->(report) { report.reported_at } },
          "agency_notified_at" => {
            label: "Agency Notified",
            type: :datetime,
            extractor: ->(report) { report.agency_notified_at },
          },
          "hours_to_notification" => {
            label: "Hours to Notification",
            type: :hours,
            extractor: ->(report) { hours_to_notification(report) },
          },
          "late_notification" => {
            label: "Late Notification",
            type: :boolean,
            extractor: ->(report) { late_notification?(report) },
          },
          "hospital_visit" => {
            label: "Hospital Visit",
            type: :boolean,
            extractor: ->(report) { report.hospital_visits.any? },
          },
        }
      end

      def self.category_label(category)
        [category.parent&.name, category.name].compact.join(" / ")
      end

      def self.hours_to_notification(report)
        return if report.occurred_at.nil? || report.agency_notified_at.nil?

        ((report.agency_notified_at - report.occurred_at) / 1.hour).round(2)
      end

      def self.late_notification?(report)
        return false unless report.sir?
        return false if report.occurred_at.nil?

        notified_at = report.agency_notified_at || Time.current
        notified_at - report.occurred_at > NOTIFICATION_HOURS.hours
      end

      def self.policy_scope(user)
        Pundit.policy_scope!(user, IncidentReport).includes(
          :hospital_visits,
          category: :parent,
          client: :person,
          reported_by: :person,
          reported_to: :person,
        )
      end

      def self.apply_filters(relation, filters)
        range_start, range_end = ShiftOccurrenceWindow.bounds(filters.fetch("date_range"))
        relation = relation.where(occurred_at: range_start..range_end).order(:occurred_at)
        relation = relation.where(client_id: filters["client_id"]) if filters["client_id"]
        relation = relation.where(category_id: filters["category_id"]) if filters["category_id"]
        relation = relation.where(report_type: filters["report_type"]) if filters["report_type"].present?
        records = relation.to_a
        filters.fetch("late_only") ? records.select { |report| late_notification?(report) } : records
      end
    end
  end
end
