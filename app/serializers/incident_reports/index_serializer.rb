class IncidentReports::IndexSerializer < ApplicationSerializer
  object_as :incident_report, model: "IncidentReport"

  include Persisted

  attributes(
    :report_type,
    :occurred_at,
    :reported_at,
    :agency_notified_at,
    :finalized_at,
    :location,
  )
end
