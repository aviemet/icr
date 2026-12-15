class Clients::SupportContactsController < Clients::BaseController
  include NestedTabCrud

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
    nested_tab_create
  end

  # @route PATCH /clients/:client_slug/support_contacts/:id (client_support_contact)
  # @route PUT /clients/:client_slug/support_contacts/:id (client_support_contact)
  def update
    nested_tab_update
  end

  # @route DELETE /clients/:client_slug/support_contacts/:id (client_support_contact)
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
    client_path(client, tab: "contacts")
  end

  def authorize_nested_owner_update!
    authorize_client_update!
  end
end
