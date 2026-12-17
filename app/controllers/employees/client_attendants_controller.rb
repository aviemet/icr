class Employees::ClientAttendantsController < Employees::BaseController
  before_action :authorize_employee_update!

  expose :clients_attendant, model: ClientsAttendant, scope: -> { employee.clients_attendants }

  strong_params :clients_attendant, permit: [:client_id, :starts_at, :role]

  # @route POST /employees/:employee_slug/client_attendants (employee_client_attendants)
  def create
    clients_attendant.assign_attributes(clients_attendant_params)
    clients_attendant.attendant = employee
    if clients_attendant.save
      redirect_to_employee_tab("assignments")
    else
      redirect_to_employee_tab("assignments", errors: clients_attendant.errors)
    end
  end

  # @route PATCH /employees/:employee_slug/client_attendants/:id (employee_client_attendant)
  # @route PUT /employees/:employee_slug/client_attendants/:id (employee_client_attendant)
  def update
    if clients_attendant.update(clients_attendant_params)
      redirect_to_employee_tab("assignments")
    else
      redirect_to_employee_tab("assignments", errors: clients_attendant.errors)
    end
  end

  # @route DELETE /employees/:employee_slug/client_attendants/:id (employee_client_attendant)
  def destroy
    clients_attendant.destroy!
    redirect_to_employee_tab("assignments")
  end
end
