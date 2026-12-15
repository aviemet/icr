class Employees::ClearancesController < Employees::BaseController
  include NestedTabCrud

  expose :clearance, model: Employee::Clearance, scope: -> { employee.clearances }

  strong_params :clearance, permit: [
    :clearance_type, :status, :cleared_on, :expires_on, :notes,
  ]

  # @route POST /employees/:employee_slug/clearances (employee_clearances)
  def create
    nested_tab_create
  end

  # @route PATCH /employees/:employee_slug/clearances/:id (employee_clearance)
  # @route PUT /employees/:employee_slug/clearances/:id (employee_clearance)
  def update
    nested_tab_update
  end

  # @route DELETE /employees/:employee_slug/clearances/:id (employee_clearance)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    clearance
  end

  def nested_tab_params
    clearance_params
  end

  def nested_tab_path
    employee_path(employee, tab: "credentials")
  end

  def authorize_nested_owner_update!
    authorize_employee_update!
  end
end
