class Households::ShiftTemplatesController < Households::BaseController
  include ShiftTemplates::OwnerActions

  expose :household, id: -> { params[:household_slug] || params[:slug] },
    scope: -> { policy_scope(Household.includes_schedule) },
    find_by: :slug
  expose :shift_template, scope: -> { household.shift_templates.includes_associated }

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
    super
  end

  # @route POST /households/:household_slug/shift_templates/:id/apply (apply_household_shift_template)
  def apply
    super
  end

  private

  def template_page_props(template, view)
    {
      household: -> { household.render(:schedule) },
      household_members: -> {
        Client.includes_schedule.where(id: household.clients.select(:id)).order(:created_at).render(:schedule)
      },
      shift_template: -> { template.render(view) },
      directors: -> { Employees::DirectorRoster.call.render(:persisted) },
    }
  end

  def redirect_to_schedule(**flash)
    redirect_back_or_to schedule_household_path(household), **flash
  end

  def combine_offer_payload
    { "household_slug" => household.slug }
  end

  def default_template_name
    I18n.t("views.shift_templates.defaults.name", name: household.name)
  end
end
