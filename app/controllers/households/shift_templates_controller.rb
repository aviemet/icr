class Households::ShiftTemplatesController < Households::BaseController
  expose :shift_template, scope: -> { household.shift_templates.includes_associated }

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
          { client_ids: [] },
        ],
      },
    ]

  # @route GET /households/:household_slug/shift_templates/new (new_household_shift_template)
  def new
    authorize ShiftTemplate.new(household: household)

    template = household.shift_templates.build(name: default_template_name)

    render inertia: "Households/ShiftTemplates/New", props: template_page_props(template, :form_data)
  end

  # @route GET /households/:household_slug/shift_templates/:id/edit (edit_household_shift_template)
  def edit
    authorize shift_template

    render inertia: "Households/ShiftTemplates/Edit", props: template_page_props(shift_template, :edit)
  end

  # @route POST /households/:household_slug/shift_templates (household_shift_templates)
  def create
    authorize ShiftTemplate.new(household: household)

    template = household.shift_templates.build(resolved_shift_template_params)

    if template.save
      redirect_to_household_tab(
        "templates",
        notice: t("templates.controllers.notices.created", model: "Shift template"),
      )
    else
      redirect_to new_household_shift_template_path(household), inertia: { errors: template.errors }
    end
  end

  # @route PATCH /households/:household_slug/shift_templates/:id (household_shift_template)
  # @route PUT /households/:household_slug/shift_templates/:id (household_shift_template)
  def update
    authorize shift_template

    if shift_template.update(resolved_shift_template_params)
      redirect_to_household_tab(
        "templates",
        notice: t("templates.controllers.notices.updated", model: "Shift template"),
      )
    else
      redirect_to edit_household_shift_template_path(household, shift_template),
        inertia: { errors: shift_template.errors }
    end
  end

  # @route DELETE /households/:household_slug/shift_templates/:id (household_shift_template)
  def destroy
    authorize shift_template

    shift_template.destroy!
    redirect_to_household_tab(
      "templates",
      notice: t("templates.controllers.notices.destroyed", model: "Shift template"),
    )
  end

  # @route POST /households/:household_slug/shift_templates/:id/preview (preview_household_shift_template)
  def preview
    authorize shift_template, :apply?

    result = ShiftTemplateApplicator.preview(shift_template, week_starts: parsed_week_starts)
    render json: {
      alerts: result.alerts,
      requires_explanation: result.requires_explanation,
    }
  end

  # @route POST /households/:household_slug/shift_templates/:id/apply (apply_household_shift_template)
  def apply
    authorize shift_template, :apply?

    week_starts = parsed_week_starts

    if week_starts.empty?
      redirect_to_schedule(alert: t("views.shift_templates.apply.weeks_required"))
      return
    end

    occupied_weeks = week_starts.select { |week_start|
      ShiftTemplateApplicator.week_blocked?(shift_template, week_start)
    }
    if occupied_weeks.any?
      redirect_to_schedule(alert: t("views.shift_templates.apply.occupied_week"))
      return
    end

    preview_result = ShiftTemplateApplicator.preview(shift_template, week_starts: week_starts)
    if preview_result.requires_explanation && params[:scheduling_explanation].to_s.strip.blank?
      redirect_to_schedule(alert: t("shifts.scheduling_notices.explanation_required"))
      return
    end

    if ShiftTemplateApplicator.apply(
      shift_template,
      week_starts:,
      scheduling_explanation: params[:scheduling_explanation],
      created_by: current_user,
    )
      session[:combine_offer] = { "household_slug" => household.slug }
      redirect_to_schedule(notice: t("views.shift_templates.apply.success"))
    else
      redirect_to_schedule(alert: t("views.shift_templates.apply.failed"))
    end
  end

  private

  def template_page_props(template, view)
    {
      household: -> { Household.includes_show.find(household.id).render(:show) },
      household_members: -> {
        Client.includes_show.where(id: household.clients.select(:id)).order(:created_at).render(:show)
      },
      shift_template: -> { template.render(view) },
      directors: -> { Employees::DirectorRoster.call.render(:persisted) },
    }
  end

  def redirect_to_schedule(**flash)
    redirect_back_or_to schedule_household_path(household), **flash
  end

  def parsed_week_starts
    Array(params[:week_starts]).filter_map { |value| Date.parse(value.to_s) rescue nil } # rubocop:disable Style/RescueModifier
      .map { |date| date.beginning_of_week(Setting.calendar_week_start_day) }
      .uniq
  end

  def default_template_name
    I18n.t("views.shift_templates.defaults.name", name: household.name)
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
