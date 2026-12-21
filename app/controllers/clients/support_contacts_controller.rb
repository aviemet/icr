class Clients::SupportContactsController < Clients::BaseController
  before_action :authorize_client_update!, except: [:show]

  expose :support_contact, model: Client::SupportContact, scope: -> { client.support_contacts }

  strong_params :support_contact, permit: [
    :relationship, :priority, :is_emergency, :notes,
    person_attributes: [
      :id, :first_name, :last_name, :middle_name, :nick_name,
      contact_attributes: StrongParams::CONTACT_ATTRIBUTES,
    ],
  ]

  # @route GET /clients/:client_slug/support_contacts/:id (client_support_contact)
  def show
    record = client.support_contacts.includes_show.find(params.expect(:id))

    render inertia: "Clients/SupportContacts/Show", props: {
      support_contact: -> { record.render(:show) },
      can_update: -> { policy(client).update? },
      document_categories: -> { Category.type("Document").order(:name).render(:options) },
    }
  end

  # @route GET /clients/:client_slug/support_contacts/new (new_client_support_contact)
  def new
    render inertia: "Clients/SupportContacts/New", props: {
      client: -> { client.render(:options) },
      support_contact: -> { client.support_contacts.build.render(:form_data) },
      relationship_values: -> { Client::SupportContact.relationships.keys },
    }
  end

  # @route GET /clients/:client_slug/support_contacts/:id/edit (edit_client_support_contact)
  def edit
    render inertia: "Clients/SupportContacts/Edit", props: {
      client: -> { client.render(:options) },
      support_contact: -> { support_contact.render(:persisted) },
      relationship_values: -> { Client::SupportContact.relationships.keys },
    }
  end

  # @route POST /clients/:client_slug/support_contacts (client_support_contacts)
  def create
    support_contact.assign_attributes(support_contact_params)
    build_initial_phone

    if support_contact.save
      redirect_to client_support_contact_path(client, support_contact),
        notice: t("templates.controllers.notices.created", model: "Natural support")
    else
      redirect_to new_client_support_contact_path(client), inertia: { errors: support_contact.errors }
    end
  end

  # @route PATCH /clients/:client_slug/support_contacts/:id (client_support_contact)
  # @route PUT /clients/:client_slug/support_contacts/:id (client_support_contact)
  def update
    if support_contact.update(support_contact_params)
      redirect_to client_support_contact_path(client, support_contact),
        notice: t("templates.controllers.notices.updated", model: "Natural support")
    else
      redirect_back_or_to edit_client_support_contact_path(client, support_contact),
        inertia: { errors: support_contact.errors }
    end
  end

  # @route DELETE /clients/:client_slug/support_contacts/:id (client_support_contact)
  def destroy
    support_contact.destroy!
    redirect_to_client_tab("contacts")
  end

  private

  def build_initial_phone
    number = params.dig(:phone, :number).presence
    return unless number

    person = support_contact.person
    (person.contact || person.build_contact).phones.build(name: "Mobile", number: number)
  end
end
