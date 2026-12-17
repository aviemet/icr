class Employees::ClearancesController < Employees::BaseController
  before_action :authorize_employee_update!

  expose :clearance, model: Employee::Clearance, scope: -> { employee.clearances }

  strong_params :clearance, permit: [
    :clearance_type, :status, :cleared_on, :expires_on, :notes,
  ]

  # @route POST /employees/:employee_slug/clearances (employee_clearances)
  def create
    clearance.assign_attributes(clearance_params)
    clearance.save
    redirect_to_employee_tab("credentials")
  end

  # @route PATCH /employees/:employee_slug/clearances/:id (employee_clearance)
  # @route PUT /employees/:employee_slug/clearances/:id (employee_clearance)
  def update
    clearance.update(clearance_params)
    redirect_to_employee_tab("credentials")
  end

  # @route DELETE /employees/:employee_slug/clearances/:id (employee_clearance)
  def destroy
    clearance.destroy!
    redirect_to_employee_tab("credentials")
  end
end
