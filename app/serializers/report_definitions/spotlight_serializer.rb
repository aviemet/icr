class ReportDefinitions::SpotlightSerializer < SpotlightSerializer
  SPOTLIGHT_TYPE = "report".freeze

  object_as :report_definition, model: "ReportDefinition"

  attributes(
    :slug,
    :name,
    :description,
  )
end
