class InterviewsController < ApplicationController
  include Searchable

  expose :employee_interviews, -> { search(policy_scope(Employee::Interview.includes_associated)) }
  expose :employee_interview, model: Employee::Interview, scope: ->{ policy_scope(Employee::Interview.includes_associated) }

  sortable_fields %w(employee_id scheduled_at notes)

  strong_params :employee_interview, permit: [
    :employee_id, :scheduled_at, :notes, :location, :interview_type,
  ]

  # @route GET /employees/interviews (interviews)
  def index
    authorize employee_interviews

    paginated_employee_interviews = paginate(employee_interviews, :employee_interviews)

    render inertia: "Interviews/Index", props: {
      employee_interviews: -> { paginated_employee_interviews.render(:index) },
      pagination: -> { {
        count: paginated_employee_interviews.total_count,
        **pagination_data(paginated_employee_interviews)
      } },
    }
  end

  # @route GET /employees/interviews/:id (interview)
  def show
    authorize employee_interview

    render inertia: "Interviews/Show", props: {
      employee_interview: -> { employee_interview.render(:show) }
    }
  end

  # @route GET /employees/interviews/new (new_interview)
  def new
    authorize Employee::Interview.new

    render inertia: "Interviews/New", props: {
      employee_interview: Employee::Interview.new.render(:form_data)
    }
  end

  # @route GET /employees/interviews/:id/edit (edit_interview)
  def edit
    authorize employee_interview

    render inertia: "Interviews/Edit", props: {
      employee_interview: employee_interview.render(:edit)
    }
  end

  # @route POST /employees/interviews (interviews)
  def create
    authorize Employee::Interview.new
    employee_interview.assign_attributes(employee_interview_params)

    if employee_interview.save
      redirect_to interview_url(employee_interview), notice: t("templates.controllers.notices.created", model: "Interview")
    else
      redirect_to new_interview_path, inertia: { errors: employee_interview.errors }
    end
  end

  # @route PATCH /employees/interviews/:id (interview)
  # @route PUT /employees/interviews/:id (interview)
  def update
    authorize employee_interview

    if employee_interview.update(employee_interview_params)
      redirect_to interview_url(employee_interview), notice: t("templates.controllers.notices.updated", model: "Interview")
    else
      redirect_to edit_interview_path(employee_interview), inertia: { errors: employee_interview.errors }
    end
  end

  # @route DELETE /employees/interviews/:id (interview)
  def destroy
    authorize employee_interview

    employee_interview.destroy!
    redirect_to interviews_url, notice: t("templates.controllers.notices.destroyed", model: "Interview")
  end
end
