class Employees::ManagersController < Employees::BaseController
  include NestedTabCrud

  expose :employees_manager, model: Employee::EmployeesManager, scope: -> { employee.managers_employees_managers }

  strong_params :employees_manager, permit: [:manager_id, :starts_at, :ends_at, :primary]

  # @route POST /employees/:employee_slug/managers (employee_managers)
  def create
    nested_tab_create
  end

  # @route PATCH /employees/:employee_slug/managers/:id (employee_manager)
  # @route PUT /employees/:employee_slug/managers/:id (employee_manager)
  def update
    nested_tab_update
  end

  # @route DELETE /employees/:employee_slug/managers/:id (employee_manager)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    employees_manager
  end

  def nested_tab_params
    employees_manager_params
  end

  def nested_tab_path
    employee_path(employee, tab: "assignments")
  end

  def authorize_nested_owner_update!
    authorize_employee_update!
  end
end
