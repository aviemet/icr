class Employees::SupportContactsController < Employees::BaseController
  include NestedTabCrud

  expose :support_contact, model: Employee::SupportContact, scope: -> { employee.support_contacts }

  strong_params :support_contact, permit: [
    :relationship, :priority, :is_emergency, :notes,
    person_attributes: [
      :id, :first_name, :last_name, :middle_name, :nick_name,
      contact_attributes: StrongParams::CONTACT_ATTRIBUTES,
    ],
  ]

  # @route POST /employees/:employee_slug/support_contacts (employee_support_contacts)
  def create
    nested_tab_create
  end

  # @route PATCH /employees/:employee_slug/support_contacts/:id (employee_support_contact)
  # @route PUT /employees/:employee_slug/support_contacts/:id (employee_support_contact)
  def update
    nested_tab_update
  end

  # @route DELETE /employees/:employee_slug/support_contacts/:id (employee_support_contact)
  def destroy
    nested_tab_destroy
  end

  private

  def nested_tab_record
    support_contact
  end

  def nested_tab_params
    support_contact_params
  end

  def nested_tab_path
    employee_path(employee, tab: "contacts")
  end

  def authorize_nested_owner_update!
    authorize_employee_update!
  end
end
