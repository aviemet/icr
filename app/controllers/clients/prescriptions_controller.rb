class Clients::PrescriptionsController < Clients::BaseController
  expose :prescription, scope: -> { client.prescriptions }

  ORDER_ATTRIBUTES = [
    :medication_id, :doctor_id, :starts_at, :ends_at,
    :administration_mode, :controlled_schedule, :track_inventory, :units_per_dose,
    :prn_indication, :prn_min_interval_minutes, :prn_max_doses_per_day, :prn_follow_up_minutes,
    :instructions, :rx_number, :pharmacy_id,
  ].freeze

  strong_params :prescription, permit: [
    *ORDER_ATTRIBUTES,
    dosage_attributes: [:id, :amount, :amount_unit, :freq_amount, :freq_period, :administration_method, :notes],
    medication_attributes: [:id, :name, :generic_name, :notes],
    schedule_attributes: [:window_before_minutes, :window_after_minutes, { times_of_day: [], days_of_week: [] }],
  ]

  # @route POST /clients/:client_slug/prescriptions (client_prescriptions)
  def create
    authorize Prescription.new(client:), :create?

    prescription.assign_attributes(order_params)
    if prescription.save
      sync_schedule(prescription)
      redirect_to_client_tab("medical", section: "medications")
    else
      redirect_to_client_tab("medical", section: "medications", inertia: { errors: prescription.errors })
    end
  end

  # @route PATCH /clients/:client_slug/prescriptions/:id (client_prescription)
  # @route PUT /clients/:client_slug/prescriptions/:id (client_prescription)
  def update
    authorize prescription, :update?

    if prescription.update(order_params(creating: false))
      Mar::EnsureDoses.call(prescriptions: Prescription.where(id: prescription.id))
      redirect_to_client_tab("medical", section: "medications")
    else
      redirect_to_client_tab("medical", section: "medications", inertia: { errors: prescription.errors })
    end
  end

  # @route DELETE /clients/:client_slug/prescriptions/:id (client_prescription)
  def destroy
    unless policy(prescription).destroy?
      return redirect_to_client_tab("medical", section: "medications", alert: t("medications.flash.prescription_locked"))
    end

    prescription.destroy!
    redirect_to_client_tab("medical", section: "medications")
  end

  # @route POST /clients/:client_slug/prescriptions/:id/discontinue (discontinue_client_prescription)
  def discontinue
    authorize prescription, :discontinue?

    ends_on = params[:ends_at].present? ? Date.parse(params[:ends_at].to_s) : Mar.time_zone.today
    if prescription.update(discontinued_at: Time.current, discontinued_reason: params[:discontinued_reason], ends_at: ends_on)
      Mar::EnsureDoses.call(prescriptions: Prescription.where(id: prescription.id))
      redirect_to_client_tab("medical", section: "medications", notice: t("medications.flash.discontinued"))
    else
      redirect_to_client_tab("medical", section: "medications", inertia: { errors: prescription.errors })
    end
  rescue Date::Error
    redirect_to_client_tab("medical", section: "medications", inertia: { errors: { ends_at: t("medications.errors.occurred_at_invalid") } })
  end

  # @route POST /clients/:client_slug/prescriptions/:id/change_order (change_order_client_prescription)
  def change_order
    authorize prescription, :change_order?

    replacement = client.prescriptions.build(order_params)
    replacement.replaces = prescription
    effective_on = replacement.starts_at || Mar.time_zone.today
    replacement.starts_at = effective_on

    saved = ActiveRecord::Base.transaction do
      prescription.update!(
        ends_at: [effective_on - 1, prescription.starts_at].compact.max,
        discontinued_at: Time.current,
        discontinued_reason: params[:discontinued_reason].presence || t("medications.flash.order_changed"),
      )
      replacement.save!
    rescue ActiveRecord::RecordInvalid
      raise ActiveRecord::Rollback
    end

    if saved
      copy_schedule(prescription, replacement) if params.dig(:prescription, :schedule_attributes).blank?
      sync_schedule(replacement)
      Mar::EnsureDoses.call(prescriptions: Prescription.where(id: [prescription.id, replacement.id]))
      redirect_to_client_tab("medical", section: "medications", notice: t("medications.flash.order_changed"))
    else
      redirect_to_client_tab("medical", section: "medications", inertia: { errors: replacement.errors.presence || prescription.errors })
    end
  end

  private

  def order_params(creating: true)
    attrs = prescription_params.to_h.with_indifferent_access
    @schedule_params = attrs.delete(:schedule_attributes)
    attrs[:controlled_schedule] = attrs[:controlled_schedule].presence if attrs.key?(:controlled_schedule)
    attrs[:pharmacy_id] = attrs[:pharmacy_id].presence if attrs.key?(:pharmacy_id)
    return attrs unless creating

    if attrs[:medication_id].blank? && attrs[:medication_attributes].present?
      medication = Medication.find_or_create_by!(name: attrs[:medication_attributes][:name]) do |record|
        record.generic_name = attrs[:medication_attributes][:generic_name]
        record.notes = attrs[:medication_attributes][:notes]
      end
      attrs[:medication_id] = medication.id
    end
    attrs.delete(:medication_attributes)
    attrs[:dosage_attributes]&.delete(:id)
    attrs
  end

  def sync_schedule(record)
    return if @schedule_params.blank? || record.prn?
    return if Array(@schedule_params[:times_of_day]).compact_blank.empty?

    Mar::UpdateSchedule.call(
      prescription: record,
      attributes: @schedule_params,
      effective_on: [record.starts_at, Mar.time_zone.today].compact.max,
    )
  end

  def copy_schedule(from, to)
    source = from.mar_schedules.max_by(&:starts_on)
    return if source.nil? || to.prn?

    @schedule_params = source.attributes.slice("times_of_day", "days_of_week", "window_before_minutes", "window_after_minutes")
  end
end
