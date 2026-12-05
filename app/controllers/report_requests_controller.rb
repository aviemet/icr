# frozen_string_literal: true

class ReportRequestsController < ApplicationController
  expose :report_requests, -> {
    policy_scope(ReportRequest.includes_associated.recent_first)
  }
  expose :report_request

  # @route GET /reports/history (report_history)
  def index
    authorize ReportRequest

    paginated_report_requests = paginate(report_requests, :report_requests)

    render inertia: "Reports/History", props: {
      report_requests: -> { paginated_report_requests.render(:index) },
      pagination: -> { {
        count: report_requests.count,
        **pagination_data(paginated_report_requests),
      } },
    }
  end

  # @route POST /report_requests (report_requests)
  def create
    definition = ReportDefinition.find(params.require(:report_definition_id))
    authorize ReportRequest.new
    authorize definition, :show?

    Reports::Enqueue.call(
      definition: definition,
      user: current_user,
      params: request_params(definition),
    )

    redirect_to report_definition_path(definition), notice: t("reports.queued", name: definition.name)
  rescue Reports::Filters::Invalid => e
    redirect_to report_definition_path(definition), inertia: { errors: e.errors }
  rescue ActiveRecord::RecordInvalid => e
    redirect_back_or_to report_definition_path(definition), inertia: { errors: e.record.errors }
  end

  # @route GET /report_requests/:id/download (download_report_request)
  def download
    authorize report_request, :download?

    unless report_request.downloadable?
      redirect_to report_history_path, alert: t("reports.not_ready")
      return
    end

    report_request.record_download!(user: current_user, request: request)
    send_data(
      report_request.file.download,
      filename: report_request.file.filename.to_s,
      type: report_request.file.content_type.presence || "application/octet-stream",
      disposition: "attachment",
    )
  end

  private

  def request_params(definition)
    reportable = definition.reportable
    raw = params.fetch(:report_request, {}).permit(:format, *reportable.permitted_filter_params).to_h
    format = raw.delete("format")
    values = reportable.cast_filters(definition.default_filters.merge(raw))
    dumped = reportable.dump_filters(values)
    Reports::Runner::TABULAR_FORMATS.include?(format) ? dumped.merge("format" => format) : dumped
  end
end
