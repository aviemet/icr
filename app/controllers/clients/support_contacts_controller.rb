class Clients::SupportContactsController < Clients::BaseController
  before_action :authorize_client_update!

  expose :support_contact, model: Client::SupportContact, scope: -> { client.support_contacts }

  strong_params :support_contact, permit: [
    :relationship, :priority, :is_emergency, :notes,
    person_attributes: [
      :id, :first_name, :last_name, :middle_name, :nick_name,
      contact_attributes: StrongParams::CONTACT_ATTRIBUTES,
    ],
  ]

  # @route POST /clients/:client_slug/support_contacts (client_support_contacts)
  def create
    support_contact.assign_attributes(support_contact_params)
    support_contact.save
    redirect_to_client_tab("contacts")
  end

  # @route PATCH /clients/:client_slug/support_contacts/:id (client_support_contact)
  # @route PUT /clients/:client_slug/support_contacts/:id (client_support_contact)
  def update
    support_contact.update(support_contact_params)
    redirect_to_client_tab("contacts")
  end

  # @route DELETE /clients/:client_slug/support_contacts/:id (client_support_contact)
  def destroy
    support_contact.destroy!
    redirect_to_client_tab("contacts")
  end
end
