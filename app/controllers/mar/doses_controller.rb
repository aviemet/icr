class Mar::DosesController < Mar::BaseController
  expose :dose, model: Mar::Dose, scope: -> { Mar::Dose.where(client_id: Mar::Access.clients(current_user).select(:id)) }

  # @route POST /mar/doses/:id/review (review_mar_dose)
  def review
    authorize Mar::Administration, :review?

    if params[:review_notes].blank?
      return redirect_back_with({ review_notes: t("medications.errors.review_notes_required") }, fallback: mar_oversight_path(tab: "missed"))
    end

    dose.update!(review_notes: params[:review_notes], reviewed_at: Time.current)
    Notification.where(subject: dose, acknowledged_at: nil).find_each(&:acknowledge!)
    redirect_back_with({}, fallback: mar_oversight_path(tab: "missed"), notice: t("medications.flash.dose_reviewed"))
  end

  # @route POST /mar/doses/:id/incident (incident_mar_dose)
  def incident
    authorize Mar::Administration, :review?
    authorize IncidentReport, :create?

    result = Mar::FileIncident.call(source: dose, reporter: current_employee)
    if result.success?
      redirect_to edit_incident_report_path(result.incident_report), notice: t("medications.flash.incident_filed")
    else
      redirect_back_with({ base: result.errors.to_sentence }, fallback: mar_oversight_path(tab: "missed"))
    end
  end
end
