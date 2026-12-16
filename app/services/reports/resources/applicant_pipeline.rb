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
          "status" => {
            label: "Status",
            type: :select,
            options: -> { Employee::PIPELINE_STATUSES.map { |status| [status, status.humanize] } },
          },
        }
      end

      def self.columns
        {
          "applicant_name" => { label: "Applicant", extractor: ->(employee) { employee.name } },
          "status" => { label: "Status", extractor: ->(employee) { employee.status&.humanize } },
          "pipeline_stage" => { label: "Stage", extractor: ->(employee) { employee.pipeline_stage&.name } },
          "pipeline_owner" => { label: "Owner", extractor: ->(employee) { employee.pipeline_owner&.name } },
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
          :pipeline_stage,
          { pipeline_owner: :person },
          person: [:user, { contact: [:phones, :emails] }],
        )
      end

      def self.apply_filters(relation, filters)
        range_start, range_end = ShiftOccurrenceWindow.bounds(filters.fetch("date_range"))
        relation = relation.where(created_at: range_start..range_end).order(created_at: :desc)
        relation = relation.where(status: filters["status"]) if filters["status"]
        relation
      end
    end
  end
end
