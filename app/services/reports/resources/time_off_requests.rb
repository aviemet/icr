# frozen_string_literal: true

module Reports
  module Resources
    class TimeOffRequests < PayrollBase
      def self.key
        "time_off_requests"
      end

      def self.self_service?
        true
      end

      def self.authorized?(user)
        Pundit.policy!(user, TimeOff::Request).index?
      end

      def self.filters
        {
          "date_range" => { label: "Starting between", type: :date_range, default: :current_month },
          "status" => {
            label: "Status",
            type: :select,
            options: -> { TimeOff::Request.statuses.keys.map { |status| [status, status.humanize] } },
          },
          "kind" => {
            label: "Kind",
            type: :select,
            options: [["pto", "PTO"], ["sick", "Sick"]],
          },
        }
      end

      def self.columns
        {
          "employee_number" => { label: "Employee Number", extractor: ->(request) { request.employee.number } },
          "employee_name" => { label: "Employee", extractor: ->(request) { request.employee.name } },
          "kind" => { label: "Kind", extractor: ->(request) { request.pto? ? "PTO" : "Sick" } },
          "starts_at" => { label: "Starts", type: :datetime, extractor: ->(request) { request.starts_at } },
          "ends_at" => { label: "Ends", type: :datetime, extractor: ->(request) { request.ends_at } },
          "hours" => { label: "Hours", type: :hours, total: true, extractor: ->(request) { request.hours } },
          "status" => { label: "Status", extractor: ->(request) { request.status.humanize } },
          "reviewed_at" => { label: "Reviewed", type: :datetime, extractor: ->(request) { request.reviewed_at } },
          "review_note" => { label: "Review Note", extractor: ->(request) { request.review_note } },
        }
      end

      def self.policy_scope(user)
        return TimeOff::Request.where(employee_id: own_employee_id(user)).includes(employee: :person) if own_scope?(user)

        Pundit.policy_scope!(user, TimeOff::Request).includes(employee: :person)
      end

      def self.apply_filters(relation, filters)
        range_start, range_end = ShiftOccurrenceWindow.bounds(filters.fetch("date_range"))
        relation = relation.where(starts_at: range_start..range_end).order(:starts_at)
        relation = relation.where(status: filters["status"]) if filters["status"]
        relation = relation.where(kind: filters["kind"]) if filters["kind"]
        relation
      end
    end
  end
end
