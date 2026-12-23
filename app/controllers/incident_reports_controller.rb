class IncidentReportsController < ApplicationController
  include Searchable

  expose :incident_reports, -> { search(status_filtered(IncidentReport.includes_index)) }
  expose :incident_report, scope: ->{ IncidentReport }, find: ->(id, scope){ scope.includes_associated.find(id) }

  sortable_fields %w(occurred_at reported_by_id client_id reported_at agency_notified_at reported_to_id location)

  strong_params :incident_report, permit: [
    :report_type,
    :occurred_at, :reported_by_id, :client_id, :reported_at, :agency_notified_at, :reported_to_id,
    :location, :description, :category_id, :doctor_id, :regional_center_id,
    *IncidentReports::SirForm.current.answer_keys.map(&:to_sym),
    *IncidentReport::FIR_FIELDS.keys.map(&:to_sym),
    { incident_types: [] },
  ]

  # @route GET /incident_reports (incident_reports)
  def index
    authorize incident_reports

    paginated_incident_reports = paginate(incident_reports, :incident_reports)

    render inertia: "Operations/IncidentReports/Index", props: {
      incident_reports: -> { paginated_incident_reports.render(:index) },
      pagination: -> { {
        count: incident_reports.count,
        **pagination_data(paginated_incident_reports)
      } }
    }
  end

  # @route GET /incident_reports/:id (incident_report)
  def show
    authorize incident_report
    render inertia: "Operations/IncidentReports/Show", props: {
      incident_report: -> { incident_report.render(:show) },
      can_finalize: -> { policy(incident_report).finalize? },
      can_escalate_to_sir: -> { policy(incident_report).escalate_to_sir? },
    }
  end

  # @route GET /incident_reports/new (new_incident_report)
  def new
    authorize IncidentReport.new
    render inertia: "Operations/IncidentReports/New", props: {
      incident_report: IncidentReport.new.render(:form_data),
      regional_center_options: -> { RegionalCenter.active.ordered.includes(contact: :addresses).render(:options) },
    }
  end

  # @route GET /incident_reports/:id/edit (edit_incident_report)
  def edit
    authorize incident_report
    render inertia: "Operations/IncidentReports/Edit", props: {
      incident_report: incident_report.render(:edit),
      regional_center_options: -> { RegionalCenter.active.ordered.includes(contact: :addresses).render(:options) },
    }
  end

  # @route POST /incident_reports (incident_reports)
  def create
    authorize IncidentReport.new
    if incident_report.save
      redirect_to incident_report, notice: t("templates.controllers.notices.created", model: "Incident report")
    else
      redirect_to new_incident_report_path, inertia: { errors: incident_report.errors }
    end
  end

  # @route PATCH /incident_reports/:id (incident_report)
  # @route PUT /incident_reports/:id (incident_report)
  def update
    authorize incident_report
    if incident_report.update(incident_report_params)
      redirect_to incident_report, notice: t("templates.controllers.notices.updated", model: "Incident report")
    else
      redirect_to edit_incident_report_path, inertia: { errors: incident_report.errors }
    end
  end

  # @route POST /incident_reports/:id/finalize (finalize_incident_report)
  def finalize
    authorize incident_report, :finalize?

    incident_report.finalize!(current_user)
    redirect_to incident_report, notice: t("incident_reports.finalized")
  rescue ActiveRecord::RecordInvalid
    redirect_to incident_report, alert: incident_report.errors.full_messages.to_sentence
  end

  # @route POST /incident_reports/:id/escalate_to_sir (escalate_to_sir_incident_report)
  def escalate_to_sir
    authorize incident_report, :escalate_to_sir?

    incident_report.escalate_to_sir!(current_user)
    redirect_to edit_incident_report_path(incident_report), notice: t("incident_reports.escalated_to_sir")
  rescue ActiveRecord::RecordInvalid
    redirect_to incident_report, alert: incident_report.errors.full_messages.to_sentence
  end

  # @route DELETE /incident_reports/:id (incident_report)
  def destroy
    authorize incident_report
    incident_report.destroy!
    redirect_to incident_reports_url, notice: t("templates.controllers.notices.destroyed", model: "Incident report")
  end

  private

  def status_filtered(relation)
    params[:status] == "open" ? relation.unfinalized : relation
  end
end
