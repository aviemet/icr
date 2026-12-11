class IncidentReports::SirExportsController < ApplicationController
  # @route GET /incident_reports/:id/sir_export (sir_export_incident_report)
  def show
    incident_report = IncidentReport.includes_associated.find(params.expect(:id))
    authorize incident_report, :show?

    center = if params[:regional_center_id].present?
               RegionalCenter.find(params.expect(:regional_center_id))
             end

    export = IncidentReports::SirExport.call(
      incident_report: incident_report,
      user: current_user,
      regional_center: center,
    )

    SensitiveAccessEvent.record!(
      user: current_user,
      action: :incident_report_sir_export,
      record: incident_report,
      request: request,
    )

    send_data(
      export[:content],
      filename: export[:filename],
      type: export[:content_type],
      disposition: "attachment",
    )
  end
end
