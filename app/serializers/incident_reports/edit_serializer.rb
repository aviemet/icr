class IncidentReports::EditSerializer < IncidentReports::PersistedSerializer
  has_one :sir_form, serializer: IncidentReports::SirFormSerializer do
    @object.sir_form
  end
end
