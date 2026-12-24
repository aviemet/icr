class Clients::AppointmentsController < Clients::BaseController
  before_action :authorize_client_update!

  expose :appointment, model: Client::Appointment, scope: -> { client.appointments }

  strong_params :appointment, permit: [
    :doctor_id,
    :incident_report_id,
    :appointment_at,
    :location,
    :specialty,
    :status,
    :follow_up_on,
    :staff_reason,
    :staff_questions,
    :staff_observations,
    :staff_accompanied_by,
    :clinician_findings,
    :clinician_recommendations,
    :medication_changes,
    :follow_up_instructions,
  ]

  # @route POST /clients/:client_slug/appointments (client_appointments)
  def create
    appointment.assign_attributes(appointment_params)
    if appointment.save
      redirect_to_client_tab("medical", section: "appointments", notice: t("templates.controllers.notices.created", model: "Appointment"))
    else
      redirect_to_client_tab("medical", section: "appointments", inertia: { errors: appointment.errors })
    end
  end

  # @route PATCH /clients/:client_slug/appointments/:id (client_appointment)
  # @route PUT /clients/:client_slug/appointments/:id (client_appointment)
  def update
    if appointment.update(appointment_params)
      redirect_to_client_tab("medical", section: "appointments", notice: t("templates.controllers.notices.updated", model: "Appointment"))
    else
      redirect_to_client_tab("medical", section: "appointments", inertia: { errors: appointment.errors })
    end
  end

  # @route DELETE /clients/:client_slug/appointments/:id (client_appointment)
  def destroy
    appointment.destroy!
    redirect_to_client_tab("medical", section: "appointments", notice: t("templates.controllers.notices.destroyed", model: "Appointment"))
  end
end
