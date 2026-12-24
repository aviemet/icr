# frozen_string_literal: true

module ReportExportDelivery
  extend ActiveSupport::Concern

  private

  # Yields after the download is recorded so callers can add their own audit entries.
  def deliver_report_export(definition_slug, params:, failure_path:)
    report_request = Reports::SyncExport.call(definition_slug:, user: current_user, params:)

    unless report_request.status == "complete" && report_request.file.attached?
      redirect_to failure_path, alert: t("reports.export_failed")
      return
    end

    report_request.record_download!(user: current_user, request: request)
    yield if block_given?
    send_data(
      report_request.file.download,
      filename: report_request.file.filename.to_s,
      type: report_request.file.content_type,
      disposition: "attachment",
    )
  end
end
