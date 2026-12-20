class Mar::AdministrationsController < Mar::BaseController
  expose :administration, model: Mar::Administration, scope: -> { policy_scope(Mar::Administration) }

  # @route GET /mar/administrations/:id (mar_administration)
  def show
    authorize administration
    versions = administration.versions.order(:created_at).map { |version|
      {
        id: version.id,
        event: version.event,
        created_at: version.created_at,
        actor: version.whodunnit.present? ? User.find_by(id: version.whodunnit)&.person&.name : nil,
      }
    }

    render json: { administration: administration.render(:persisted), versions: }
  end

  # @route POST /mar/administrations (mar_administrations)
  def create
    authorize Mar::Administration, :create?

    prescription = Prescription.where(client_id: Mar::Access.clients(current_user).select(:id)).find(params.require(:prescription_id))
    dose = params[:dose_id].present? ? prescription.mar_doses.find(params.expect(:dose_id)) : nil

    result = Mar::RecordAdministration.call(
      user: current_user,
      prescription:,
      dose:,
      params: administration_params,
      step_up:,
      request:,
    )
    redirect_back_with(result.errors, fallback: med_pass_path(client: prescription.client.slug), notice: t("medications.flash.recorded"))
  end

  # @route POST /mar/administrations/:id/void (void_mar_administration)
  def void
    authorize administration, :void?

    result = Mar::VoidAdministration.call(user: current_user, administration:, params: void_params, step_up:, request:)
    redirect_back_with(result.errors, fallback: med_pass_path(client: administration.client.slug), notice: t("medications.flash.voided"))
  end

  # @route POST /mar/administrations/:id/follow_up (follow_up_mar_administration)
  def follow_up
    authorize administration, :follow_up?

    effectiveness = params[:prn_effectiveness].presence
    unless Mar::Administration.prn_effectivenesses.key?(effectiveness.to_s)
      return redirect_back_with({ prn_effectiveness: t("medications.errors.follow_up_required") }, fallback: med_pass_path)
    end

    administration.update!(
      prn_effectiveness: effectiveness,
      prn_follow_up_notes: params[:prn_follow_up_notes].presence,
      prn_followed_up_at: Time.current,
    )
    Notification.where(subject: administration, read_at: nil).find_each(&:mark_read!)
    redirect_back_with({}, fallback: med_pass_path(client: administration.client.slug), notice: t("medications.flash.follow_up_saved"))
  end

  private

  def administration_params
    params.permit(
      :outcome, :occurred_at, :reason, :prn_reason, :notes, :attested, :replaces_id,
      :step_up_password, :witness_id, :witness_password,
    ).to_h
  end

  def void_params
    params.permit(:void_reason, :step_up_password, :witness_id, :witness_password).to_h
  end
end
