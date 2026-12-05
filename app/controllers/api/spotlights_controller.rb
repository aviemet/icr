class Api::SpotlightsController < Api::ApiController
  # @route GET /api/spotlights (api_spotlights)
  def index
    query = params[:q].to_s.strip

    return render json: [] if query.blank?

    employees = policy_scope(Employee.includes_associated).search(query).limit(10)
    clients = policy_scope(Client.includes_associated).search(query).limit(10)
    trainings = policy_scope(Employee::Training.includes_associated).search(query).limit(10)
    doctors = policy_scope(Doctor.includes_associated).search(query).limit(10)
    households = policy_scope(Household).search(query).limit(10)

    results = []
    results.concat(employees.render(:spotlight))
    results.concat(clients.render(:spotlight))
    results.concat(trainings.render(:spotlight))
    results.concat(doctors.render(:spotlight))
    results.concat(households.render(:spotlight))

    if Flipper.enabled?(:vendors, current_user)
      vendors = policy_scope(Vendor.includes_associated).search(query).limit(10)
      results.concat(vendors.render(:spotlight))
    end

    results.concat(runnable_report_definitions(query).render(:spotlight))

    render json: results
  end

  private

  def runnable_report_definitions(query)
    return ReportDefinition.none unless policy(ReportDefinition).index?

    pattern = "%#{ReportDefinition.sanitize_sql_like(query)}%"
    runnable_ids = ReportDefinitionPolicy::Scope.new(current_user, ReportDefinition.system_reports).runnable_ids

    ReportDefinition.where(id: runnable_ids)
      .where("report_definitions.name ILIKE :pattern OR report_definitions.description ILIKE :pattern", pattern: pattern)
      .order(:name)
      .limit(10)
  end
end
