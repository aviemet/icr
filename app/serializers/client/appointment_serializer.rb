class Client::AppointmentSerializer < ApplicationSerializer
  object_as :appointment, model: "Client::Appointment"

  attributes(
    :client_id,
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
  )
end
