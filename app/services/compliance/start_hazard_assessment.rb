# frozen_string_literal: true

module Compliance
  class StartHazardAssessment
    Result = Struct.new(:submission, :existing, :missing_template, keyword_init: true)

    def self.call(...)
      new(...).call
    end

    def initialize(user:, household: nil, client: nil, started_via: "manual")
      @user = user
      @household = household
      @client = client
      @started_via = started_via
    end

    def call
      template = Compliance::FormTemplate.active.find_by(slug: Compliance::HazardAssessmentSeed::TEMPLATE_SLUG)
      return Result.new(missing_template: true) if template.blank?

      existing = existing_submission(template)
      return Result.new(existing: existing) if existing.present?

      Result.new(
        submission: Compliance::FormSubmission.new(
          form_template: template,
          household: household,
          client: client_for_submission,
          conducted_by: user.person&.employee,
          inspected_on: Date.current,
          due_on: Date.current,
          status: :draft,
          started_via: started_via,
          template_version: template.form_version,
        ),
      )
    end

    private

    attr_reader :user, :household, :client, :started_via

    def existing_submission(template)
      scope = template.form_submissions.incomplete
      if client.present?
        if household.present?
          scope.find_by(household_id: household.id) || scope.find_by(client_id: client.id)
        else
          scope.find_by(client_id: client.id)
        end
      else
        scope.find_by(household_id: household.id)
      end
    end

    def client_for_submission
      return client if client.present?

      household&.clients&.first
    end
  end
end
