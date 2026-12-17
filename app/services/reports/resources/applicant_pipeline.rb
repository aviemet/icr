# frozen_string_literal: true

module Reports
  module Resources
    class ApplicantPipeline < PeopleBase
      def self.key
        "applicant_pipeline"
      end

      def self.filters
        {
          "date_range" => { label: "Applied between", type: :date_range, default: :year_to_date },
          "hiring_state" => {
            label: "Hiring State",
            type: :select,
            options: -> {
              Employee::HIRING_STATES.map { |state| [state, state.humanize] }
            },
          },
        }
      end

      def self.columns
        {
          "applicant_name" => { label: "Applicant", extractor: ->(employee) { employee.name } },
          "hiring_state" => { label: "Hiring State", extractor: ->(employee) { employee.hiring_state.humanize } },
          "desired_job_title" => { label: "Desired Job Title", extractor: ->(employee) { employee.desired_job_title&.name } },
          "application_source" => { label: "Source", extractor: ->(employee) { employee.application_source } },
          "applied_on" => { label: "Applied", type: :date, extractor: ->(employee) { local_date(employee.created_at) } },
          "desired_compensation" => {
            label: "Desired Compensation",
            type: :currency,
            extractor: ->(employee) { employee.desired_compensation&.to_d },
          },
          "desired_compensation_period" => {
            label: "Compensation Period",
            extractor: ->(employee) { employee.desired_compensation_period&.humanize },
          },
          "phone" => { label: "Phone", extractor: ->(employee) { contact_phone(employee.contact) } },
          "email" => {
            label: "Email",
            extractor: ->(employee) { contact_email(employee.contact) || employee.person.user&.email },
          },
        }
      end

      def self.policy_scope(user)
        employee_scope(user).pipeline.includes(
          :desired_job_title,
          :current_application_outcome,
          :offers,
          person: [:user, { contact: [:phones, :emails] }],
        )
      end

      def self.apply_filters(relation, filters)
        range_start, range_end = ShiftOccurrenceWindow.bounds(filters.fetch("date_range"))
        relation = relation.where(created_at: range_start..range_end).order(created_at: :desc)
        if filters["hiring_state"].present?
          relation = relation.with_hiring_states([filters["hiring_state"]])
        end
        relation
      end
    end
  end
end
