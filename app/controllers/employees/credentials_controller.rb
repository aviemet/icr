class Employees::CredentialsController < Employees::BaseController
  before_action :authorize_employee_update!

  expose :credential, model: Employee::Credential, scope: -> { employee.credentials }

  strong_params :credential, permit: [
    :name, :credential_type, :number, :issued_on, :expires_on, :notes,
  ]

  # @route POST /employees/:employee_slug/credentials (employee_credentials)
  def create
    credential.assign_attributes(credential_params)
    credential.save
    redirect_to_employee_tab("credentials")
  end

  # @route PATCH /employees/:employee_slug/credentials/:id (employee_credential)
  # @route PUT /employees/:employee_slug/credentials/:id (employee_credential)
  def update
    credential.update(credential_params)
    redirect_to_employee_tab("credentials")
  end

  # @route DELETE /employees/:employee_slug/credentials/:id (employee_credential)
  def destroy
    credential.destroy!
    redirect_to_employee_tab("credentials")
  end
end
