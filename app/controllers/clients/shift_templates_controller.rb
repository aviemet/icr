class Clients::ShiftTemplatesController < Clients::BaseController
  include ShiftTemplates::OwnerActions

  expose :client, id: -> { params[:client_slug] || params[:slug] },
    scope: -> { policy_scope(Client.includes_schedule) },
    find_by: :slug
  expose :shift_template, scope: -> { visible_templates.includes_associated }

  # @route GET /clients/:client_slug/shift_templates/new (new_client_shift_template)
  def new
    authorize ShiftTemplate.new(owner_attributes)

    template = visible_templates.build(name: default_template_name)

    render inertia: "Clients/ShiftTemplates/New", props: {
      client: -> { client.render(:schedule) },
      household_members: -> { household_member_props },
      shift_template: -> { template.render(:form_data) },
      directors: -> { Employees::DirectorRoster.call.render(:persisted) },
    }
  end

  # @route GET /clients/:client_slug/shift_templates/:id/edit (edit_client_shift_template)
  def edit
    authorize shift_template

    render inertia: "Clients/ShiftTemplates/Edit", props: {
      client: -> { client.render(:schedule) },
      household_members: -> { household_member_props },
      shift_template: -> { shift_template.render(:edit) },
      directors: -> { Employees::DirectorRoster.call.render(:persisted) },
    }
  end

  # @route POST /clients/:client_slug/shift_templates (client_shift_templates)
  def create
    authorize ShiftTemplate.new(owner_attributes)

    template = visible_templates.build(resolved_shift_template_params)

    if template.save
      redirect_to_client_tab(
        "templates",
        notice: t("templates.controllers.notices.created", model: "Shift template"),
      )
    else
      redirect_to new_client_shift_template_path(client), inertia: { errors: template.errors }
    end
  end

  # @route PATCH /clients/:client_slug/shift_templates/:id (client_shift_template)
  # @route PUT /clients/:client_slug/shift_templates/:id (client_shift_template)
  def update
    authorize shift_template

    if shift_template.update(resolved_shift_template_params)
      redirect_to_client_tab(
        "templates",
        notice: t("templates.controllers.notices.updated", model: "Shift template"),
      )
    else
      redirect_to edit_client_shift_template_path(client, shift_template),
        inertia: { errors: shift_template.errors }
    end
  end

  # @route DELETE /clients/:client_slug/shift_templates/:id (client_shift_template)
  def destroy
    authorize shift_template

    shift_template.destroy!
    redirect_to_client_tab(
      "templates",
      notice: t("templates.controllers.notices.destroyed", model: "Shift template"),
    )
  end

  # @route POST /clients/:client_slug/shift_templates/:id/preview (preview_client_shift_template)
  def preview
    super
  end

  # @route POST /clients/:client_slug/shift_templates/:id/apply (apply_client_shift_template)
  def apply
    super
  end

  private

  def visible_templates
    client.visible_shift_templates
  end

  def owner_attributes
    if client.household
      { household: client.household }
    else
      { client: client }
    end
  end

  def household_member_props
    return [] unless client.household

    Client.includes_schedule.where(id: client.household.clients.select(:id)).order(:created_at).render(:schedule)
  end

  def schedule_redirect_path
    return schedule_household_path(client.household) if client.household

    schedule_client_path(client)
  end

  def redirect_to_schedule(**flash)
    redirect_back_or_to schedule_redirect_path, **flash
  end

  def combine_offer_payload
    if client.household
      { "household_slug" => client.household.slug }
    else
      { "client_slug" => client.slug }
    end
  end

  def default_template_name
    owner_name = client.household&.name.presence || client.person&.name
    I18n.t("views.shift_templates.defaults.name", name: owner_name)
  end
end
