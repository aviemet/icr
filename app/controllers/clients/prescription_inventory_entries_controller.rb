class Clients::PrescriptionInventoryEntriesController < Clients::BaseController
  require_feature :medication_administration

  WITNESSED_KINDS = %w[wasted returned destroyed adjustment].freeze
  ADJUST_KINDS = %w[returned destroyed adjustment].freeze
  ALLOWED_KINDS = (%w[received] + WITNESSED_KINDS).freeze

  expose :prescription, id: -> { params[:prescription_id] }, scope: -> { client.prescriptions }

  # @route POST /clients/:client_slug/prescriptions/:prescription_id/inventory_entries (client_prescription_inventory_entries)
  def create
    kind = params[:kind].to_s
    authorize Mar::InventoryEntry, ADJUST_KINDS.include?(kind) ? :adjust? : :create?

    errors = validate(kind)
    witness = verify_witness(kind, errors) if errors.empty?
    return fail_with(errors) if errors.any?

    Mar::Inventory.record!(
      prescription:,
      kind:,
      quantity: quantity_for(kind),
      performed_by: current_user.person.employee,
      witness:,
      source: params[:source].presence,
      reason: params[:reason].presence,
    )
    redirect_back_or_to client_path(client, tab: "medical", section: "controlled"), notice: t("medications.flash.inventory_saved")
  rescue Mar::Inventory::InsufficientStock => e
    fail_with(base: e.message)
  rescue ActiveRecord::RecordInvalid => e
    fail_with(base: e.record.errors.full_messages.to_sentence)
  end

  private

  def step_up
    @step_up ||= Auth::StepUp.new(user: current_user, session:, request:)
  end

  def quantity_for(kind)
    value = params.expect(:quantity).to_d
    kind == "adjustment" ? value : value.abs
  end

  def validate(kind)
    errors = {}
    errors[:kind] = t("medications.errors.kind_invalid") unless ALLOWED_KINDS.include?(kind)
    errors[:base] = t("medications.errors.not_tracked") unless prescription.track_inventory?
    errors[:quantity] = t("medications.errors.quantity_invalid") if params[:quantity].blank? || params.expect(:quantity).to_d.zero?
    errors[:reason] = t("medications.errors.reason_required") if WITNESSED_KINDS.include?(kind) && params[:reason].blank?
    if prescription.controlled? && !(step_up.fresh? || step_up.verify_password(params[:step_up_password].to_s))
      errors[:step_up_password] = t("medications.errors.step_up_required")
    end
    errors
  end

  def verify_witness(kind, errors)
    return unless WITNESSED_KINDS.include?(kind) || (prescription.controlled? && kind == "received")

    result = Mar::WitnessVerification.call(
      witness_id: params[:witness_id],
      password: params[:witness_password],
      actor: current_user.person&.employee,
      request:,
    )
    errors[:witness_password] = t("medications.errors.#{result.error_key}") unless result.ok?
    result.witness
  end

  def fail_with(errors)
    redirect_back_or_to client_path(client, tab: "medical", section: "controlled"), inertia: { errors: }
  end
end
