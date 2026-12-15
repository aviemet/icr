class Employees::ClientManagersController < Employees::BaseController
  include NestedTabCrud

  expose :clients_manager, model: ClientsManager, scope: -> { employee.clients_managers }

  strong_params :clients_manager, permit: [:client_id, :starts_at, :ends_at]

  # @route POST /employees/:employee_slug/client_managers (employee_client_managers)
  def create
    nested_tab_create
  end

  # @route PATCH /employees/:employee_slug/client_managers/:id (employee_client_manager)
  # @route PUT /employees/:employee_slug/client_managers/:id (employee_client_manager)
  def update
    nested_tab_update
  end

  # @route DELETE /employees/:employee_slug/client_managers/:id (employee_client_manager)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    clients_manager
  end

  def nested_tab_params
    clients_manager_params
  end

  def nested_tab_path
    employee_path(employee, tab: "assignments")
  end

  def authorize_nested_owner_update!
    authorize_employee_update!
  end

  def after_nested_tab_assign
    clients_manager.manager = employee
  end
end
