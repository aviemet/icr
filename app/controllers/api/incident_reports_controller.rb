class Api::IncidentReportsController < Api::ApiController
  # @route GET /api/options/incident_reports (api_incident_reports_options)
  def options
    authorize IncidentReport, :index?
    reports = policy_scope(IncidentReport.includes(client: :person).order(occurred_at: :desc)).limit(100)
    render json: reports.map { |report|
      {
        id: report.id.to_s,
        label: [
          report.client&.full_name.presence || report.client&.name,
          report.occurred_at&.to_date&.iso8601,
          report.location.presence,
        ].compact.join(" · "),
      }
    }
  end
end
