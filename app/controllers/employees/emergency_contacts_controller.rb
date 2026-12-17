# frozen_string_literal: true

class Employees::EmergencyContactsController < Employees::BaseController
  before_action :authorize_employee_update!

  expose :emergency_contact, model: Employee::EmergencyContact, scope: -> { employee.emergency_contacts }

  strong_params :emergency_contact, permit: [
    :relationship, :priority, :notes,
    person_attributes: [
      :id, :first_name, :last_name, :middle_name, :nick_name,
      contact_attributes: StrongParams::CONTACT_ATTRIBUTES,
    ],
  ]

  # @route POST /employees/:employee_slug/emergency_contacts (employee_emergency_contacts)
  def create
    emergency_contact.assign_attributes(emergency_contact_params)
    emergency_contact.save
    redirect_to_employee_tab("contacts")
  end

  # @route PATCH /employees/:employee_slug/emergency_contacts/:id (employee_emergency_contact)
  # @route PUT /employees/:employee_slug/emergency_contacts/:id (employee_emergency_contact)
  def update
    emergency_contact.update(emergency_contact_params)
    redirect_to_employee_tab("contacts")
  end

  # @route DELETE /employees/:employee_slug/emergency_contacts/:id (employee_emergency_contact)
  def destroy
    emergency_contact.destroy!
    redirect_to_employee_tab("contacts")
  end
end
