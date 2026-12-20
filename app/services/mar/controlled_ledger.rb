class Mar::ControlledLedger
  ENTRY_LIMIT = 100

  def initialize(client:)
    @client = client
  end

  def prescriptions
    @prescriptions ||= client.prescriptions.inventory_tracked.includes(:medication, :dosage).order(:created_at).to_a
  end

  def payload
    {
      prescriptions: prescriptions.map { |prescription| prescription_payload(prescription) },
      counts: client.mar_counts.ordered.includes(:lines, counted_by: :person, witness: :person).limit(20).map { |count| count.render(:persisted) },
    }
  end

  private

  attr_reader :client

  def prescription_payload(prescription)
    entries = prescription.mar_inventory_entries
      .includes(performed_by: :person, witness: :person)
      .order(created_at: :desc, id: :desc)
      .limit(ENTRY_LIMIT)
    {
      id: prescription.id,
      medication_name: prescription.medication&.name,
      generic_name: prescription.medication&.generic_name,
      controlled: prescription.controlled?,
      controlled_schedule: prescription.controlled_schedule,
      active: prescription.active_on? && !prescription.discontinued?,
      units_per_dose: prescription.units_per_dose.to_f,
      on_hand: prescription.on_hand.to_f,
      days_remaining: Mar::SupplyForecast.days_remaining(prescription)&.to_f&.round(1),
      open_discrepancies: prescription.mar_count_lines.unresolved.count,
      entries: entries.map { |entry| entry.render(:persisted) },
    }
  end
end
