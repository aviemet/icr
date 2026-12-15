class Employees::IdentificationsController < Employees::BaseController
  include NestedTabCrud

  expose :identification, scope: -> { employee.identifications }

  strong_params :identification, permit: [
    :id_type, :number, :notes, :issued_at, :expires_at, :category_id,
  ]

  # @route POST /employees/:employee_slug/identifications (employee_identifications)
  def create
    nested_tab_create
  end

  # @route PATCH /employees/:employee_slug/identifications/:id (employee_identification)
  # @route PUT /employees/:employee_slug/identifications/:id (employee_identification)
  def update
    nested_tab_update
  end

  # @route DELETE /employees/:employee_slug/identifications/:id (employee_identification)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    identification
  end

  def nested_tab_params
    identification_params
  end

  def nested_tab_path
    employee_path(employee, tab: "credentials")
  end

  def authorize_nested_owner_update!
    authorize_employee_update!
  end
end
