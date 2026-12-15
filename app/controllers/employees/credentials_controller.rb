class Employees::CredentialsController < Employees::BaseController
  include NestedTabCrud

  expose :credential, model: Employee::Credential, scope: -> { employee.credentials }

  strong_params :credential, permit: [
    :name, :credential_type, :number, :issued_on, :expires_on, :notes,
  ]

  # @route POST /employees/:employee_slug/credentials (employee_credentials)
  def create
    nested_tab_create
  end

  # @route PATCH /employees/:employee_slug/credentials/:id (employee_credential)
  # @route PUT /employees/:employee_slug/credentials/:id (employee_credential)
  def update
    nested_tab_update
  end

  # @route DELETE /employees/:employee_slug/credentials/:id (employee_credential)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    credential
  end

  def nested_tab_params
    credential_params
  end

  def nested_tab_path
    employee_path(employee, tab: "credentials")
  end

  def authorize_nested_owner_update!
    authorize_employee_update!
  end
end
