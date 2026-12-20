class Mar::CountLinesController < Mar::BaseController
  expose :count_line, model: Mar::CountLine, scope: -> {
    Mar::CountLine.joins(:count).where(mar_counts: { client_id: Mar::Access.clients(current_user).select(:id) })
  }

  # @route POST /mar/count_lines/:id/resolve (resolve_mar_count_line)
  def resolve
    authorize Mar::InventoryEntry, :resolve_discrepancy?
    authorize Mar::InventoryEntry, :adjust? if ActiveModel::Type::Boolean.new.cast(params[:apply_correction])

    result = Mar::ResolveDiscrepancy.call(
      user: current_user,
      line: count_line,
      params: params.permit(:resolution, :apply_correction, :step_up_password, :witness_id, :witness_password).to_h,
      step_up:,
      request:,
    )
    redirect_back_with(result.errors, fallback: mar_oversight_path(tab: "discrepancies"), notice: t("medications.flash.discrepancy_resolved"))
  end

  # @route POST /mar/count_lines/:id/incident (incident_mar_count_line)
  def incident
    authorize Mar::InventoryEntry, :resolve_discrepancy?
    authorize IncidentReport, :create?

    result = Mar::FileIncident.call(source: count_line, reporter: current_employee)
    if result.success?
      redirect_to edit_incident_report_path(result.incident_report), notice: t("medications.flash.incident_filed")
    else
      redirect_back_with({ base: result.errors.to_sentence }, fallback: mar_oversight_path(tab: "discrepancies"))
    end
  end
end
