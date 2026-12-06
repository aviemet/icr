class Api::ClientsController < ApplicationController
  expose :clients, -> { policy_scope(Client.includes_associated) }
  expose :client, id: ->{ params[:slug] }, scope: ->{ policy_scope(Client.includes_associated) }, find_by: :slug

  # @route GET /api/options/clients (api_clients_options)
  def options
    render json: clients.render(:options)
  end

  # @route GET /api/clients/:slug/schedule {param: :slug} (api_client_schedule)
  def schedule
    authorize client, :schedule?

    range_start, range_end = DateRangeCalculator.new(params).call
    masters = client.schedule_events_between(range_start, range_end)

    render json: Calendar::RenderSchedule.call(
      events: masters,
      range_start: range_start,
      range_end: range_end,
      view: :client,
    )
  end

  # @route GET /api/clients/:slug/schedule/coverage {param: :slug} (api_client_schedule_coverage)
  def schedule_coverage
    authorize client, :schedule?

    render json: Clients::CoverageSerializer.render(Clients::CoverageGaps.coverage_for([client]).sole)
  end

  # @route GET /api/clients/:slug/attendant_options {param: :slug} (api_client_attendant_options)
  def attendant_options
    authorize client, :show?

    assigned_ids = client.clients_attendants.pluck(:attendant_id)
    assigned_employees = Employee.where(id: assigned_ids).includes(:person).to_a
    candidate_employees = policy_scope(Employee)
      .actively_employed
      .includes(:person)
      .where.not(id: assigned_ids)
      .order(:number)
      .to_a

    payload = Requirement::ClientAttendantCandidates.call(
      client: client,
      employees: assigned_employees + candidate_employees,
    )
    employees_by_id = payload[:employees].index_by { |row| row[:id] }

    render json: {
      facets: payload[:facets],
      employees: candidate_employees.filter_map { |employee| employees_by_id[employee.id.to_s] },
      assigned: assigned_employees.filter_map { |employee| employees_by_id[employee.id.to_s] },
    }
  end
end
