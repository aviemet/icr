# frozen_string_literal: true

module Reports
  module Resources
    class HiresAndSeparations < PeopleBase
      Row = Data.define(:employee, :event, :date) do
        def job_title
          employee.job_title || employee.employees_job_titles.max_by { |assignment| assignment.starts_at.to_i }&.job_title
        end
      end

      def self.key
        "hires_and_separations"
      end

      def self.filters
        {
          "date_range" => { label: "Dates", type: :date_range, default: :year_to_date },
        }
      end

      def self.columns
        {
          "event" => { label: "Event", extractor: ->(row) { row.event } },
          "date" => { label: "Date", type: :date, extractor: ->(row) { row.date } },
          "employee_name" => { label: "Employee", extractor: ->(row) { row.employee.name } },
          "employee_number" => { label: "Employee Number", extractor: ->(row) { row.employee.number } },
          "job_title" => { label: "Job Title", extractor: ->(row) { row.job_title&.name } },
          "termination_reason" => {
            label: "Separation Reason",
            extractor: ->(row) { row.event == "Separation" ? row.employee.termination_reason : nil },
          },
          "eligible_for_rehire" => {
            label: "Eligible for Rehire",
            type: :boolean,
            extractor: ->(row) { row.event == "Separation" ? row.employee.eligible_for_hire : nil },
          },
        }
      end

      def self.records(user, filters)
        date_range = filters.fetch("date_range")
        range_start, range_end = ShiftOccurrenceWindow.bounds(date_range)
        employees = employee_scope(user).workforce
          .includes(:person, :job_title, employees_job_titles: :job_title)
        hires = employees.where(active_at: date_range).map do |employee|
          Row.new(employee: employee, event: "Hire", date: employee.active_at)
        end
        separations = employees.where(inactive_at: range_start..range_end).map do |employee|
          Row.new(employee: employee, event: "Separation", date: local_date(employee.inactive_at))
        end

        (hires + separations).sort_by { |row| [row.date, row.employee.name.to_s.downcase] }
      end
    end
  end
end
