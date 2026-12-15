class Employees::TrainingsController < Employees::BaseController
  include NestedTabCrud

  expose :employees_training, model: Employee::EmployeesTraining, scope: -> { employee.employees_trainings }

  strong_params :employees_training, permit: [:training_id, :started_at, :completed_at]

  # @route POST /employees/:employee_slug/trainings (employee_trainings)
  def create
    nested_tab_create
  end

  # @route PATCH /employees/:employee_slug/trainings/:id (employee_training)
  # @route PUT /employees/:employee_slug/trainings/:id (employee_training)
  def update
    nested_tab_update
  end

  # @route DELETE /employees/:employee_slug/trainings/:id (employee_training)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    employees_training
  end

  def nested_tab_params
    employees_training_params
  end

  def nested_tab_path
    employee_path(employee, tab: "trainings")
  end

  def authorize_nested_owner_update!
    authorize_employee_update!
  end

  def before_nested_tab_persist
    return if employees_training_params[:completed_at].blank?

    authorize Employee::Training, :complete?, policy_class: Employee::TrainingPolicy
  end
end
