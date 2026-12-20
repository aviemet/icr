class ApplicantsController < ApplicationController
  include Searchable
  include EmployeeStatusTransitions

  DEFAULT_HIRING_STATES = %w[open offered].freeze

  expose :employees, -> { pipeline_employees }
  expose :employee,
    id: -> { params[:slug] },
    find_by: :slug,
    scope: -> { policy_scope(applicant_member_scope) }

  sortable_fields %w(active_at inactive_at number status people.first_name people.last_name)

  filterable_fields :number, :created_at,
    active_at: { type: :date_range },
    first_name: { column: "people.first_name" },
    last_name: { column: "people.last_name" },
    job_title: { column: "job_titles.name", joins: :job_title },
    job_titles: { column: "job_titles.name", joins: :job_title, type: :in },
    eligible_for_hire: { type: :exact }

  # @route GET /employees/applicants (applicants)
  def index
    authorize Employee, :directory?

    paginated_employees = paginate(employees, :employees)
    page_employees = paginated_employees.to_a

    render inertia: "Applicants/Index", props: {
      employees: -> { page_employees.map { |record| record.render(:index) } },
      can_updates: -> {
        page_employees.to_h { |record| [record.id, policy(record).update?] }
      },
      pagination: -> { {
        count: employees.count,
        **pagination_data(paginated_employees)
      } },
      job_title_options: -> { Employee::JobTitle.order(:name).distinct.pluck(:name) },
    }
  end

  # @route GET /employees/applicants/:slug (applicant)
  def show
    authorize employee

    if employee.workforce?
      redirect_to Employees::ShowPath.call(employee) and return
    end

    requirement_fulfillments = Requirement::FulfillmentForEmployee.call(employee)

    render inertia: "Applicants/Show", props: {
      employee: -> { employee.render(:applicant_show) },
      can_update: -> { policy(employee).update? },
      requirement_fulfillments: -> { requirement_fulfillments.to_h },
      document_categories: -> { Category.type("Document").order(:name).render(:options) },
    }
  end

  # @route GET /employees/applicants/new (new_applicant)
  def new
    authorize Employee.new

    render inertia: "Employees/New", props: {
      employee: Employee.new(status: :applicant).render(:form_data),
    }
  end

  # @route GET /employees/applicants/:slug/status (status_applicant)
  def status
    authorize employee, :update?

    if employee.workforce?
      redirect_to Employees::ShowPath.status_path(employee) and return
    end

    redirect_to Employees::ShowPath.call(employee, tab: "hiring")
  end

  # @route PUT /employees/applicants/:slug/status (status_applicant)
  def update_status
    authorize employee, :update?

    perform_employee_status_update(employee)
  end

  private

  def applicant_member_scope
    case action_name
    when "show"
      Employee.includes_applicant_show
    when "status"
      Employee.includes_show
    else
      Employee.includes_associated
    end
  end

  def pipeline_employees
    relation = policy_scope(
      Employee.includes_roster.includes(:interviews).left_joins(:person),
    ).pipeline
    hiring_states = Array(params[:hiring_states].presence || params["hiring_states"]).presence
    relation = relation.with_hiring_states(hiring_states || DEFAULT_HIRING_STATES)
    search(relation)
  end
end
