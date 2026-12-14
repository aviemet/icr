class IncidentReports::SirFormSerializer < BaseSerializer
  attributes(
    code: { type: :string },
    revision: { type: :string },
  )

  has_many :type_groups, serializer: IncidentReports::SirForms::TypeGroupSerializer
  has_one :option_lists, serializer: IncidentReports::SirForms::OptionListsSerializer
  has_many :agencies, serializer: IncidentReports::SirForms::AgencySerializer
end
