class Employees::ClientAttendantsController < Employees::BaseController
  include NestedTabCrud

  expose :clients_attendant, model: ClientsAttendant, scope: -> { employee.clients_attendants }

  strong_params :clients_attendant, permit: [:client_id, :starts_at, :role]

  # @route POST /employees/:employee_slug/client_attendants (employee_client_attendants)
  def create
    nested_tab_create
  end

  # @route PATCH /employees/:employee_slug/client_attendants/:id (employee_client_attendant)
  # @route PUT /employees/:employee_slug/client_attendants/:id (employee_client_attendant)
  def update
    nested_tab_update
  end

  # @route DELETE /employees/:employee_slug/client_attendants/:id (employee_client_attendant)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    clients_attendant
  end

  def nested_tab_params
    clients_attendant_params
  end

  def nested_tab_path
    employee_path(employee, tab: "assignments")
  end

  def nested_tab_persist_errors?
    true
  end

  def authorize_nested_owner_update!
    authorize_employee_update!
  end

  def after_nested_tab_assign
    clients_attendant.attendant = employee
  end
end
