# frozen_string_literal: true

class ReportRequests::IndexSerializer < ReportRequestSerializer
  attributes(
    :id,
    :created_at,
    :updated_at,
  )

  type "string", optional: false
  def name
    @object.definition_snapshot["name"] || @object.report_definition&.name
  end

  type "string", optional: false
  def report_slug
    @object.definition_snapshot["slug"] || @object.report_definition&.slug
  end

  type "string", optional: false
  delegate :output_format, to: :@object

  attribute :phi, type: :boolean do
    @object.phi?
  end

  type "{ label: string, value: string }[]", optional: false
  def filters_summary
    @object.filters_summary.map { |label, value| { label: label, value: value.to_s } }
  end

  type "string", optional: true
  def download_path
    return nil unless @object.downloadable?

    Rails.application.routes.url_helpers.download_report_request_path(@object)
  end

  type "string", optional: true
  def requested_by_name
    @object.requested_by&.person&.name
  end
end
