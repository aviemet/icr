# frozen_string_literal: true

module Reports
  module Resources
    class MedicationOnTimeRate < MedicationsBase
      Row = Data.define(:employee, :scheduled, :on_time, :late, :not_given, :prn, :voided) do
        def on_time_rate
          return if scheduled.zero?

          (on_time * 100.0 / scheduled).round(1)
        end
      end

      def self.key
        "medication_on_time_rate"
      end

      def self.filters
        {
          "date_range" => { label: "Recorded between", type: :date_range, default: :previous_month },
          "employee_id" => { label: "Employee", type: :employee },
        }
      end

      def self.columns
        {
          "employee" => { label: "Employee", extractor: ->(row) { row.employee.name } },
          "employee_number" => { label: "Employee Number", extractor: ->(row) { row.employee.number } },
          "scheduled" => { label: "Scheduled Doses Recorded", type: :number, total: true, extractor: ->(row) { row.scheduled } },
          "on_time" => { label: "On Time", type: :number, total: true, extractor: ->(row) { row.on_time } },
          "late" => { label: "Late", type: :number, total: true, extractor: ->(row) { row.late } },
          "not_given" => { label: "Not Given", type: :number, total: true, extractor: ->(row) { row.not_given } },
          "on_time_rate" => { label: "On-Time Rate (%)", type: :number, extractor: ->(row) { row.on_time_rate } },
          "prn" => { label: "As-Needed Given", type: :number, total: true, extractor: ->(row) { row.prn } },
          "voided" => { label: "Voided Entries", type: :number, total: true, extractor: ->(row) { row.voided } },
        }
      end

      def self.records(user, filters)
        range_start, range_end = bounds(filters)
        relation = Mar::Administration.where(client_id: visible_client_ids(user), occurred_at: range_start..range_end)
          .includes(:dose, administered_by: :person)
        relation = relation.where(administered_by_id: filters["employee_id"]) if filters["employee_id"]
        relation.group_by(&:administered_by).map { |employee, administrations| row_for(employee, administrations) }
          .sort_by { |row| row.employee.name.to_s.downcase }
      end

      def self.row_for(employee, administrations)
        effective = administrations.select(&:effective?)
        scheduled = effective.reject(&:prn?)
        Row.new(
          employee:,
          scheduled: scheduled.size,
          on_time: scheduled.count { |administration| !administration.late? },
          late: scheduled.count(&:late?),
          not_given: scheduled.count { |administration| !administration.outcome_given? },
          prn: effective.count { |administration| administration.prn? && administration.outcome_given? },
          voided: administrations.count(&:voided?),
        )
      end
    end
  end
end
