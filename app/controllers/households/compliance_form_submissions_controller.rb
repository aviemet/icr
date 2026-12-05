class Households::ComplianceFormSubmissionsController < Households::BaseController
  require_feature :compliance_forms

  expose :form_submission, model: Compliance::FormSubmission, scope: -> { Compliance::FormSubmission.all }

  # @route POST /households/:household_slug/compliance_form_submissions (household_compliance_form_submissions)
  def create
    template = Compliance::FormTemplate.active.find_by(slug: Compliance::HazardAssessmentSeed::TEMPLATE_SLUG)
    if template.blank?
      redirect_to household_path(household, tab: "compliance"), alert: t("compliance.alerts.hazard_template_missing")
      return
    end

    existing = template.form_submissions.incomplete.find_by(household_id: household.id)
    if existing.present?
      authorize existing, :show?
      redirect_to edit_compliance_form_submission_path(existing)
      return
    end

    submission = Compliance::FormSubmission.new(
      form_template: template,
      household: household,
      client: household.clients.first,
      conducted_by: current_user.person&.employee,
      inspected_on: Date.current,
      due_on: Date.current,
      status: :draft,
      started_via: "manual",
      template_version: template.form_version,
    )
    authorize submission

    if submission.save
      redirect_to edit_compliance_form_submission_path(submission), notice: t("templates.controllers.notices.created", model: "Inspection")
    else
      redirect_to household_path(household, tab: "compliance"), inertia: { errors: submission.errors }
    end
  end
end
