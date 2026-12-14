class IncidentReports::SirForms::OptionListsSerializer < BaseSerializer
  has_many :client_sex, serializer: IncidentReports::SirForms::OptionSerializer do
    Array(@object["client_sex"])
  end

  has_many :certainty, serializer: IncidentReports::SirForms::OptionSerializer do
    Array(@object["certainty"])
  end

  has_many :perpetrator_relationship, serializer: IncidentReports::SirForms::OptionSerializer do
    Array(@object["perpetrator_relationship"])
  end

  has_many :location_kind, serializer: IncidentReports::SirForms::OptionSerializer do
    Array(@object["location_kind"])
  end
end
