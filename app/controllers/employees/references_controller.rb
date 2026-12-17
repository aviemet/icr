# frozen_string_literal: true

class Employees::ReferencesController < Employees::BaseController
  before_action :authorize_employee_update!

  expose :reference, model: Employee::Reference, scope: -> { employee.references }

  strong_params :reference, permit: [
    :relationship, :priority, :notes,
    person_attributes: [
      :id, :first_name, :last_name, :middle_name, :nick_name,
      contact_attributes: StrongParams::CONTACT_ATTRIBUTES,
    ],
  ]

  # @route POST /employees/:employee_slug/references (employee_references)
  def create
    reference.assign_attributes(reference_params)
    reference.save
    redirect_to Employees::ShowPath.call(employee, tab: "contacts")
  end

  # @route PATCH /employees/:employee_slug/references/:id (employee_reference)
  # @route PUT /employees/:employee_slug/references/:id (employee_reference)
  def update
    reference.update(reference_params)
    redirect_to Employees::ShowPath.call(employee, tab: "contacts")
  end

  # @route DELETE /employees/:employee_slug/references/:id (employee_reference)
  def destroy
    reference.destroy!
    redirect_to Employees::ShowPath.call(employee, tab: "contacts")
  end
end
