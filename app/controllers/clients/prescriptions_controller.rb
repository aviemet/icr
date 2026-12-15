class Clients::PrescriptionsController < Clients::BaseController
  include NestedTabCrud

  expose :prescription, scope: -> { client.prescriptions }

  strong_params :prescription, permit: [
    :medication_id, :doctor_id, :starts_at, :ends_at,
    dosage_attributes: [:id, :amount, :amount_unit, :freq_amount, :freq_period, :administration_method, :notes],
    medication_attributes: [:id, :name, :generic_name, :notes],
  ]

  # @route POST /clients/:client_slug/prescriptions (client_prescriptions)
  def create
    nested_tab_create
  end

  # @route PATCH /clients/:client_slug/prescriptions/:id (client_prescription)
  # @route PUT /clients/:client_slug/prescriptions/:id (client_prescription)
  def update
    nested_tab_update
  end

  # @route DELETE /clients/:client_slug/prescriptions/:id (client_prescription)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    prescription
  end

  def nested_tab_params
    prescription_params
  end

  def nested_create_params
    attrs = prescription_params.to_h
    if attrs[:medication_id].blank? && attrs[:medication_attributes].present?
      medication = Medication.find_or_create_by!(name: attrs[:medication_attributes][:name]) do |record|
        record.generic_name = attrs[:medication_attributes][:generic_name]
        record.notes = attrs[:medication_attributes][:notes]
      end
      attrs[:medication_id] = medication.id
    end
    attrs.delete(:medication_attributes)
    attrs
  end

  def nested_tab_path
    client_path(client, tab: "medical", section: "medications")
  end

  def authorize_nested_owner_update!
    authorize_client_update!
  end
end
