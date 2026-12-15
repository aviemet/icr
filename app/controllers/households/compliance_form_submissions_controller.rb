class Households::ComplianceFormSubmissionsController < Households::BaseController
  require_feature :compliance_forms

  expose :form_submission, model: Compliance::FormSubmission, scope: -> { Compliance::FormSubmission.all }

  # @route POST /households/:household_slug/compliance_form_submissions (household_compliance_form_submissions)
  def create
    result = Compliance::StartHazardAssessment.call(user: current_user, household: household)
    if result.missing_template
      redirect_to household_path(household, tab: "compliance"), alert: t("compliance.alerts.hazard_template_missing")
      return
    end

    if result.existing.present?
      authorize result.existing, :show?
      redirect_to edit_compliance_form_submission_path(result.existing)
      return
    end

    submission = result.submission
    authorize submission

    if submission.save
      redirect_to edit_compliance_form_submission_path(submission), notice: t("templates.controllers.notices.created", model: "Inspection")
    else
      redirect_to household_path(household, tab: "compliance"), inertia: { errors: submission.errors }
    end
  end
end
