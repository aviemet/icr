class IncidentReportsController < ApplicationController
  include Searchable

  expose :incident_reports, -> { search(IncidentReport.includes_associated) }
  expose :incident_report, scope: ->{ IncidentReport }, find: ->(id, scope){ scope.includes_associated.find(id) }

  sortable_fields %w(occurred_at reported_by_id client_id reported_at agency_notified_at reported_to_id location)

  strong_params :incident_report, permit: [
    :occurred_at, :reported_by_id, :client_id, :reported_at, :agency_notified_at, :reported_to_id,
    :location, :description, :category_id, :doctor_id, :regional_center_id,
    :client_sex, :client_name, :client_dob, :client_uci, :client_address, :case_manager_name,
    :report_date, :incident_date_certainty, :incident_time_certainty, :regional_center_notified_person,
    :incident_type_other, :crime_type_other, :hospital_type_other, :other_type_specify, :last_fall_on,
    :medical_treatment, :treating_physician, :hospital_name, :perpetrator_relationship, :location_kind,
    :other_custodian_name, :other_custodian_address, :other_custodian_city_zip, :other_custodian_phone,
    :ccl_contacted, :ccl_contacted_on, :ccl_contact_name,
    :cps_contacted, :cps_contacted_on, :cps_contact_name,
    :parent_guardian_contacted, :parent_guardian_contacted_on, :parent_guardian_contact_name,
    :police_contacted, :police_contacted_on, :police_contact_name, :police_badge,
    :dhs_contacted, :dhs_contacted_on, :dhs_contact_name,
    :aps_contacted, :aps_contacted_on, :aps_contact_name,
    :ltco_contacted, :ltco_contacted_on, :ltco_contact_name,
    :other_agency_contacted, :other_agency_label, :other_agency_contacted_on, :other_agency_contact_name,
    :individual_priority, :immediate_action, :prevention_plan, :witnesses, :optional_comments,
    :reporting_person_name, :reporting_person_phone, :signature_text, :signed_on,
    { incident_types: [] },
  ]

  # @route GET /incident_reports (incident_reports)
  def index
    authorize incident_reports

    paginated_incident_reports = paginate(incident_reports, :incident_reports)

    render inertia: "IncidentReports/Index", props: {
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
    render inertia: "IncidentReports/Show", props: {
      incident_report: -> { incident_report.render(:show) }
    }
  end

  # @route GET /incident_reports/new (new_incident_report)
  def new
    authorize IncidentReport.new
    render inertia: "IncidentReports/New", props: {
      incident_report: IncidentReport.new.render(:form_data),
      regional_center_options: -> { RegionalCenter.active.ordered.includes(contact: :addresses).render(:options) },
    }
  end

  # @route GET /incident_reports/:id/edit (edit_incident_report)
  def edit
    authorize incident_report
    render inertia: "IncidentReports/Edit", props: {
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

  # @route DELETE /incident_reports/:id (incident_report)
  def destroy
    authorize incident_report
    incident_report.destroy!
    redirect_to incident_reports_url, notice: t("templates.controllers.notices.destroyed", model: "Incident report")
  end
end
