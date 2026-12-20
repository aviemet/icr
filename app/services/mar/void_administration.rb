class Mar::VoidAdministration
  Result = Struct.new(:administration, :errors, keyword_init: true) do
    def success?
      errors.blank?
    end
  end

  def self.call(...)
    new(...).call
  end

  def initialize(user:, administration:, params:, step_up:, request:)
    @user = user
    @administration = administration
    @params = params.to_h.symbolize_keys
    @step_up = step_up
    @request = request
    @errors = {}
  end

  def call
    errors[:void_reason] = I18n.t("medications.errors.void_reason_required") if params[:void_reason].blank?
    witness = verify_controlled if errors.empty?
    return Result.new(administration:, errors:) if errors.any?

    administration.prescription.with_lock do
      administration.update!(voided_at: Time.current, void_reason: params[:void_reason])
      reverse_inventory(witness)
      reopen_dose
    end
    Result.new(administration:, errors: {})
  rescue ActiveRecord::RecordInvalid => e
    Result.new(administration:, errors: { base: e.record.errors.full_messages.to_sentence })
  end

  private

  attr_reader :user, :administration, :params, :step_up, :request, :errors

  def stock_affected?
    administration.inventory_entries.kind_administered.exists?
  end

  def verify_controlled
    return unless administration.prescription.controlled? && stock_affected?

    unless step_up.fresh? || step_up.verify_password(params[:step_up_password].to_s)
      errors[:step_up_password] = I18n.t("medications.errors.step_up_required")
      return
    end

    result = Mar::WitnessVerification.call(
      witness_id: params[:witness_id],
      password: params[:witness_password],
      actor: user.person&.employee,
      request:,
    )
    errors[:witness_password] = I18n.t("medications.errors.#{result.error_key}") unless result.ok?
    result.witness
  end

  def reverse_inventory(witness)
    administration.inventory_entries.kind_administered.find_each do |entry|
      Mar::Inventory.record!(
        prescription: administration.prescription,
        kind: :void_reversal,
        quantity: entry.quantity.abs,
        performed_by: user.person.employee,
        witness:,
        administration:,
        reason: params[:void_reason],
      )
    end
  end

  def reopen_dose
    dose = administration.dose
    return if dose.nil? || dose.administrations.effective.exists?

    dose.update!(status: :pending, resolved_at: nil)
  end
end
