class Clients::ShiftTemplatesController < Clients::BaseController
  expose :shift_template, scope: -> { client.shift_templates.includes_associated }

  strong_params :shift_template,
    permit: [
      :name,
      {
        shift_template_entries_attributes: [
          :id,
          :day_of_week,
          :starts_at,
          :ends_at,
          :employee_id,
          :service_type_id,
          :_destroy,
        ],
      },
    ]

  # @route GET /clients/:client_slug/shift_templates/new (new_client_shift_template)
  def new
    authorize ShiftTemplate.new(client: client)

    template = client.shift_templates.build(name: default_template_name)

    render inertia: "Clients/ShiftTemplates/New", props: {
      client: -> { Client.includes_show.find(client.id).render(:show) },
      shift_template: -> { template.render(:form_data) },
      directors: -> { Employees::DirectorRoster.call.render(:persisted) },
    }
  end

  # @route GET /clients/:client_slug/shift_templates/:id/edit (edit_client_shift_template)
  def edit
    authorize shift_template

    render inertia: "Clients/ShiftTemplates/Edit", props: {
      client: -> { Client.includes_show.find(client.id).render(:show) },
      shift_template: -> { shift_template.render(:edit) },
      directors: -> { Employees::DirectorRoster.call.render(:persisted) },
    }
  end

  # @route POST /clients/:client_slug/shift_templates (client_shift_templates)
  def create
    authorize ShiftTemplate.new(client: client)

    template = client.shift_templates.build(resolved_shift_template_params)

    if template.save
      redirect_to edit_client_shift_template_path(client, template),
        notice: t("templates.controllers.notices.created", model: "Shift template")
    else
      redirect_to new_client_shift_template_path(client), inertia: { errors: template.errors }
    end
  end

  # @route PATCH /clients/:client_slug/shift_templates/:id (client_shift_template)
  # @route PUT /clients/:client_slug/shift_templates/:id (client_shift_template)
  def update
    authorize shift_template

    if shift_template.update(resolved_shift_template_params)
      redirect_to edit_client_shift_template_path(client, shift_template),
        notice: t("templates.controllers.notices.updated", model: "Shift template")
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

  # @route POST /clients/:client_slug/shift_templates/:id/apply (apply_client_shift_template)
  def apply
    authorize shift_template, :apply?

    week_starts = Array(params[:week_starts]).filter_map { |value| Date.parse(value.to_s) rescue nil } # rubocop:disable Style/RescueModifier

    if week_starts.empty?
      redirect_to edit_client_shift_template_path(client, shift_template),
        alert: t("views.shift_templates.apply.weeks_required")
      return
    end

    if ShiftTemplateApplicator.apply(
      shift_template,
      week_starts:,
      scheduling_explanation: params[:scheduling_explanation],
      created_by: current_user,
    )
      redirect_to schedule_client_path(client),
        notice: t("views.shift_templates.apply.success")
    else
      redirect_to edit_client_shift_template_path(client, shift_template),
        alert: t("views.shift_templates.apply.failed")
    end
  end

  private

  def default_template_name
    I18n.t("views.shift_templates.defaults.name", name: client.person&.name)
  end

  def resolved_shift_template_params
    attrs = shift_template_params.to_h
    entries = attrs["shift_template_entries_attributes"] || attrs[:shift_template_entries_attributes]
    return attrs if entries.blank?

    resolved_entries = Array(entries).map { |entry| resolve_entry_service_type(entry.to_h) }
    attrs.merge("shift_template_entries_attributes" => resolved_entries)
  end

  def resolve_entry_service_type(entry)
    id_or_slug = entry["service_type_id"].presence || entry[:service_type_id].presence
    return entry if id_or_slug.blank?

    service_type = ServiceType.active.assignable.find_by(id: id_or_slug) ||
      ServiceType.active.assignable.find_by(slug: id_or_slug) ||
      ServiceType.find_by(slug: "regular")
    entry.merge("service_type_id" => service_type&.id)
  end
end
