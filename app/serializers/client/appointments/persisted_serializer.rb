class Client::Appointments::PersistedSerializer < Client::AppointmentSerializer
  include Persisted

  belongs_to :doctor, serializer: Doctors::PersistedSerializer, optional: true
  belongs_to :incident_report, serializer: IncidentReports::PersistedSerializer, optional: true
end
