class Prescriptions::PersistedSerializer < PrescriptionSerializer
  include Persisted

  belongs_to :medication, serializer: MedicationSerializer
  belongs_to :dosage, serializer: DosageSerializer
  belongs_to :doctor, serializer: Doctors::PersistedSerializer
  belongs_to :client, serializer: Clients::PersistedSerializer
  belongs_to :pharmacy, serializer: Pharmacies::OptionsSerializer, optional: true
  has_many :mar_schedules, serializer: Mar::Schedules::PersistedSerializer

  type :number, optional: true
  def on_hand
    @object.on_hand.to_f if @object.track_inventory?
  end
end
