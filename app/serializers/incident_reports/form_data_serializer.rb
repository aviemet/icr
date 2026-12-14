class IncidentReports::FormDataSerializer < IncidentReportSerializer
  has_one :sir_form, serializer: IncidentReports::SirFormSerializer do
    @object.sir_form
  end
end
