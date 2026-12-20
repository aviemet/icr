class Mar::ResolveDiscrepancy
  Result = Struct.new(:line, :errors, keyword_init: true) do
    def success?
      errors.blank?
    end
  end

  def self.call(...)
    new(...).call
  end

  def initialize(user:, line:, params:, step_up:, request:)
    @user = user
    @line = line
    @params = params.to_h.symbolize_keys
    @step_up = step_up
    @request = request
    @errors = {}
  end

  def call
    errors[:resolution] = I18n.t("medications.errors.resolution_required") if params[:resolution].blank?
    witness = verify_correction if errors.empty? && apply_correction?
    return Result.new(line:, errors:) if errors.any?

    line.prescription.with_lock do
      if apply_correction?
        Mar::Inventory.record!(
          prescription: line.prescription,
          kind: :count_correction,
          quantity: line.discrepancy,
          performed_by: user.person.employee,
          witness:,
          count_line: line,
          reason: params[:resolution],
        )
      end
      line.update!(resolved_at: Time.current, resolution: params[:resolution])
    end
    Notification.where(subject: line, acknowledged_at: nil).find_each(&:acknowledge!)
    Result.new(line:, errors: {})
  rescue Mar::Inventory::InsufficientStock => e
    Result.new(line:, errors: { base: e.message })
  end

  private

  attr_reader :user, :line, :params, :step_up, :request, :errors

  def apply_correction?
    ActiveModel::Type::Boolean.new.cast(params[:apply_correction])
  end

  def verify_correction
    unless step_up.fresh? || step_up.verify_password(params[:step_up_password].to_s)
      errors[:step_up_password] = I18n.t("medications.errors.step_up_required")
      return
    end

    result = Mar::WitnessVerification.call(
      witness_id: params[:witness_id], password: params[:witness_password], actor: user.person&.employee, request:,
    )
    errors[:witness_password] = I18n.t("medications.errors.#{result.error_key}") unless result.ok?
    result.witness
  end
end
