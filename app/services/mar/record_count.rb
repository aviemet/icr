class Mar::RecordCount
  Result = Struct.new(:count, :errors, keyword_init: true) do
    def success?
      errors.blank?
    end

    def discrepancy?
      count&.lines&.any?(&:discrepancy?) || false
    end
  end

  def self.call(...)
    new(...).call
  end

  def self.countable_prescriptions(client)
    client.prescriptions.controlled.active.where(discontinued_at: nil).includes(:medication, :dosage).order(:created_at)
  end

  def initialize(user:, client:, params:, step_up:, request:)
    @user = user
    @client = client
    @params = params.to_h.deep_symbolize_keys
    @step_up = step_up
    @request = request
    @errors = {}
  end

  def call
    prescriptions = self.class.countable_prescriptions(client).to_a
    return failure(base: I18n.t("medications.errors.count_empty")) if prescriptions.empty?

    gate = Mar::RecordingGate.call(user:, client:)
    return failure(base: I18n.t("medications.gate.#{gate.error_key}")) unless gate.allowed?

    counted = counted_by_prescription
    prescriptions.each do |prescription|
      value = counted.dig(prescription.id, :counted)
      errors[:"lines.#{prescription.id}.counted"] = I18n.t("medications.errors.quantity_invalid") if value.blank? || value.to_d.negative?
    end
    unless step_up.fresh? || step_up.verify_password(params[:step_up_password].to_s)
      errors[:step_up_password] = I18n.t("medications.errors.step_up_required")
    end
    return failure if errors.any?

    witness = verify_witness
    return failure if errors.any?

    count = persist(prescriptions, counted, witness, gate.shift)
    return failure if errors.any?

    notify(count)
    Result.new(count:, errors: {})
  end

  private

  attr_reader :user, :client, :params, :step_up, :request, :errors

  def employee
    user.person&.employee
  end

  def counted_by_prescription
    lines = params[:lines]
    return lines.to_h { |prescription_id, line| [prescription_id.to_s, line] } if lines.is_a?(Hash)

    Array(lines).index_by do |line|
      line[:prescription_id].to_s
    end
  end

  def verify_witness
    result = Mar::WitnessVerification.call(
      witness_id: params[:witness_id], password: params[:witness_password], actor: employee, request:,
    )
    errors[:witness_password] = I18n.t("medications.errors.#{result.error_key}") unless result.ok?
    result.witness
  end

  def persist(prescriptions, counted, witness, shift)
    count = nil
    ActiveRecord::Base.transaction do
      count = client.mar_counts.create!(
        counted_by: employee, witness:, shift:, occurred_at: Time.current, notes: params[:notes].presence,
      )
      prescriptions.each do |prescription|
        prescription.with_lock do
          line = count.lines.build(
            prescription:,
            expected: prescription.on_hand,
            counted: counted.dig(prescription.id, :counted).to_d,
            explanation: counted.dig(prescription.id, :explanation).presence,
          )
          next if line.save

          errors[:"lines.#{prescription.id}.explanation"] = I18n.t("medications.errors.explanation_required")
        end
      end
      raise ActiveRecord::Rollback if errors.any?
    end
    errors.any? ? nil : count
  end

  def notify(count)
    count.lines.select(&:discrepancy?).each { |line| Mar::Notify.discrepancy(line) }
  end

  def failure(extra = {})
    Result.new(count: nil, errors: errors.merge(extra))
  end
end
