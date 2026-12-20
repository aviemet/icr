class Mar::CountsController < Mar::BaseController
  # @route POST /mar/counts (mar_counts)
  def create
    authorize Mar::InventoryEntry, :count?

    client = Mar::Access.clients(current_user).find(params.require(:client_id))
    result = Mar::RecordCount.call(user: current_user, client:, params: count_params, step_up:, request:)
    notice = result.discrepancy? ? t("medications.flash.count_discrepancy") : t("medications.flash.count_saved")
    redirect_back_with(result.errors, fallback: med_pass_path(client: client.slug), notice:)
  end

  private

  def count_params
    params.permit(
      :notes, :witness_id, :witness_password, :step_up_password,
      lines: {},
    ).to_h
  end
end
