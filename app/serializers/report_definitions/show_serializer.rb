# frozen_string_literal: true

class ReportDefinitions::ShowSerializer < ReportDefinitionSerializer
  attributes(
    :id,
    :created_at,
    :updated_at,
  )

  attribute :phi, type: :boolean do
    @object.phi?
  end

  attribute :tabular, type: :boolean do
    @object.reportable&.tabular? || false
  end

  type "Record<string, ReportFilterConfig>", optional: false
  def filter_schema
    reportable = @object.reportable
    return {} if reportable.nil?

    Reports::Filters.client_schema(reportable.filters, @object.default_filters)
  end

  type "string[]", optional: false
  def column_labels
    reportable = @object.reportable
    return [] unless reportable&.tabular?

    reportable.headers(Array(@object.columns).map(&:to_s))
  end
end
