class Clients::ComplianceFormSubmissionsController < Clients::BaseController
  require_feature :compliance_forms

  expose :form_submission, model: Compliance::FormSubmission, scope: -> { Compliance::FormSubmission.all }

  # @route POST /clients/:client_slug/compliance_form_submissions (client_compliance_form_submissions)
  def create
    result = Compliance::StartHazardAssessment.call(
      user: current_user,
      client: client,
      household: client.household,
      started_via: started_via_param,
    )
    if result.missing_template
      redirect_to client_path(client, tab: "compliance"), alert: t("compliance.alerts.hazard_template_missing")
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
      redirect_to client_path(client, tab: "compliance"), inertia: { errors: submission.errors }
    end
  end

  private

  def started_via_param
    allowed = Compliance::FormSubmission.started_via.keys
    value = params[:started_via].to_s
    return value if allowed.include?(value)

    "manual"
  end
end
