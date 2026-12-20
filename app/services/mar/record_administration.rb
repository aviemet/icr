class Mar::RecordAdministration
  FUTURE_TOLERANCE = 5.minutes

  Result = Struct.new(:administration, :errors, keyword_init: true) do
    def success?
      errors.blank?
    end
  end

  def self.call(...)
    new(...).call
  end

  def initialize(user:, prescription:, params:, step_up:, request:, dose: nil)
    @user = user
    @prescription = prescription
    @dose = dose
    @params = params.to_h.symbolize_keys
    @step_up = step_up
    @request = request
    @errors = {}
  end

  def call
    validate_basics
    return failure if errors.any?

    gate = Mar::RecordingGate.call(user:, client: prescription.client, at: occurred_at)
    return failure(base: I18n.t("medications.gate.#{gate.error_key}")) unless gate.allowed?

    add_error(:reason, I18n.t("medications.errors.off_shift_reason")) if gate.off_shift && params[:reason].blank?
    dose ? validate_dose : validate_prn
    validate_outcome_reason
    witness = verify_controlled
    return failure if errors.any?

    administration = persist(gate.shift, witness)
    Result.new(administration:, errors: {})
  rescue Mar::Inventory::InsufficientStock => e
    failure(base: e.message)
  rescue ActiveRecord::RecordInvalid => e
    failure(base: e.record.errors.full_messages.to_sentence)
  end

  private

  attr_reader :user, :prescription, :dose, :params, :step_up, :request, :errors

  def employee
    @employee ||= user.person&.employee
  end

  def outcome
    params[:outcome].to_s
  end

  def given?
    outcome == "given"
  end

  def occurred_at
    @occurred_at ||= begin
      value = params[:occurred_at].presence
      value ? Time.zone.parse(value.to_s) : Time.current
    rescue ArgumentError
      nil
    end
  end

  def validate_basics
    add_error(:outcome, I18n.t("medications.errors.outcome_invalid")) unless Mar::Administration.outcomes.key?(outcome)
    add_error(:attested, I18n.t("medications.errors.attestation_required")) unless ActiveModel::Type::Boolean.new.cast(params[:attested])
    add_error(:occurred_at, I18n.t("medications.errors.occurred_at_invalid")) if occurred_at.nil?
    return if occurred_at.nil?

    add_error(:occurred_at, I18n.t("medications.errors.occurred_in_future")) if occurred_at > Time.current + FUTURE_TOLERANCE
    if occurred_at < Setting.mar_late_entry_limit_hours.to_i.hours.ago
      add_error(:occurred_at, I18n.t("medications.errors.beyond_late_limit", hours: Setting.mar_late_entry_limit_hours))
    end
    add_error(:base, I18n.t("medications.errors.discontinued")) if prescription.discontinued? && occurred_at > prescription.discontinued_at
    add_error(:base, I18n.t("medications.errors.inactive_order")) unless prescription.active_on?(occurred_at.in_time_zone(Mar.time_zone).to_date)
    validate_replacement
  end

  def validate_replacement
    return if params[:replaces_id].blank?

    replaced = prescription.mar_administrations.find_by(id: params[:replaces_id])
    add_error(:base, I18n.t("medications.errors.replacement_invalid")) if replaced.nil? || !replaced.voided? || replaced.replacement.present?
  end

  def validate_dose
    add_error(:base, I18n.t("medications.errors.dose_mismatch")) if dose.prescription_id != prescription.id
    add_error(:base, I18n.t("medications.errors.dose_already_recorded")) if dose.administrations.effective.exists?
    add_error(:base, I18n.t("medications.errors.dose_reviewed")) if dose.missed? && dose.reviewed?
    add_error(:occurred_at, I18n.t("medications.errors.before_window")) if occurred_at < dose.window_starts_at
    return unless occurred_at > dose.window_ends_at && params[:reason].blank?

    add_error(:reason, I18n.t("medications.errors.late_reason_required"))
  end

  def validate_prn
    unless prescription.prn?
      add_error(:base, I18n.t("medications.errors.scheduled_requires_dose"))
      return
    end

    add_error(:outcome, I18n.t("medications.errors.prn_outcome")) unless %w[given refused].include?(outcome)
    return unless given?

    add_error(:prn_reason, I18n.t("medications.errors.prn_reason_required")) if params[:prn_reason].blank?
    guard = Mar::PrnGuard.new(prescription)
    add_error(:occurred_at, I18n.t("medications.errors.prn_interval", next_at: Mar.clock(guard.next_allowed_at))) unless guard.interval_ok?(occurred_at)
    add_error(:base, I18n.t("medications.errors.prn_daily_max", max: prescription.prn_max_doses_per_day)) unless guard.daily_max_ok?(occurred_at)
  end

  def validate_outcome_reason
    return if given? || params[:reason].present?

    add_error(:reason, I18n.t("medications.errors.reason_required"))
  end

  def verify_controlled
    return unless prescription.controlled? && given?

    unless step_up.fresh? || step_up.verify_password(params[:step_up_password].to_s)
      add_error(:step_up_password, I18n.t("medications.errors.step_up_required"))
      return
    end
    return unless Setting.mar_witness_controlled_administration

    result = Mar::WitnessVerification.call(
      witness_id: params[:witness_id], password: params[:witness_password], actor: employee, request:,
    )
    add_error(:witness_password, I18n.t("medications.errors.#{result.error_key}")) unless result.ok?
    result.witness
  end

  def persist(shift, witness)
    prescription.with_lock do
      administration = prescription.mar_administrations.create!(
        dose:,
        client_id: prescription.client_id,
        administered_by: employee,
        shift:,
        witness:,
        outcome:,
        occurred_at:,
        attested_at: Time.current,
        administration_mode: prescription.administration_mode,
        amount: prescription.dosage&.amount,
        amount_unit: prescription.dosage&.amount_unit,
        route: prescription.dosage&.administration_method,
        reason: params[:reason].presence,
        prn_reason: params[:prn_reason].presence,
        notes: params[:notes].presence,
        prn_follow_up_due_at: prn_follow_up_due_at,
        replaces_id: params[:replaces_id].presence,
      )
      record_inventory(administration, witness)
      resolve_dose
      administration
    end
  end

  def prn_follow_up_due_at
    return unless dose.nil? && given?

    minutes = prescription.prn_follow_up_minutes || Setting.mar_prn_follow_up_minutes.to_i
    minutes.positive? ? occurred_at + minutes.minutes : nil
  end

  def record_inventory(administration, witness)
    return unless given? && prescription.track_inventory?
    return if !prescription.controlled? && prescription.on_hand.to_d < prescription.units_per_dose

    Mar::Inventory.record!(
      prescription:,
      kind: :administered,
      quantity: prescription.units_per_dose,
      performed_by: employee,
      witness:,
      administration:,
      occurred_at:,
    )
  end

  def resolve_dose
    return if dose.nil?

    dose.update!(status: outcome, resolved_at: Time.current)
  end

  def add_error(key, message)
    errors[key] ||= message
  end

  def failure(extra = {})
    Result.new(administration: nil, errors: errors.merge(extra))
  end
end
