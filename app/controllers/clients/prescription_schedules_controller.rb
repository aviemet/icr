class Clients::PrescriptionSchedulesController < Clients::BaseController
  require_feature :medication_administration

  expose :prescription, id: -> { params[:prescription_id] }, scope: -> { client.prescriptions }

  # @route PATCH /clients/:client_slug/prescriptions/:prescription_id/schedule (client_prescription_schedule)
  # @route PUT /clients/:client_slug/prescriptions/:prescription_id/schedule (client_prescription_schedule)
  def update
    authorize prescription, :update?

    if prescription.prn?
      return redirect_to_client_tab("medical", section: "medications", inertia: { errors: { times_of_day: t("medications.errors.schedule_prn") } })
    end

    effective_on = params[:effective_on].present? ? Date.parse(params[:effective_on].to_s) : Mar.time_zone.today
    result = Mar::UpdateSchedule.call(prescription:, attributes: schedule_params, effective_on:)

    if result.success?
      redirect_to_client_tab("medical", section: "medications", notice: t("medications.flash.schedule_saved"))
    else
      redirect_to_client_tab("medical", section: "medications", inertia: { errors: { times_of_day: result.errors.to_sentence } })
    end
  rescue Date::Error
    redirect_to_client_tab("medical", section: "medications", inertia: { errors: { effective_on: t("medications.errors.occurred_at_invalid") } })
  end

  private

  def schedule_params
    params.expect(schedule: [:window_before_minutes, :window_after_minutes, times_of_day: [], days_of_week: []]).to_h
  end
end
