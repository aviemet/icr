class Settings::IspTemplatesController < ApplicationController
  include SettingsAccess

  # @route GET /settings/isp_templates (settings_isp_templates)
  def index
    authorize IspTemplate

    render inertia: "Settings/IspTemplates", props: {
      isp_templates: -> {
        policy_scope(IspTemplate)
          .includes(:isp_template_objectives, :client_isps)
          .order(active: :desc)
          .ordered
          .render(:index)
      },
    }
  end

  # @route GET /settings/isp_templates/new (new_settings_isp_template)
  def new
    authorize IspTemplate

    render inertia: "Settings/IspTemplates/New"
  end

  # @route GET /settings/isp_templates/:slug/edit (edit_settings_isp_template)
  def edit
    isp_template = find_isp_template
    authorize isp_template

    render inertia: "Settings/IspTemplates/Edit", props: {
      isp_template: -> { isp_template.render(:index) },
    }
  end

  # @route POST /settings/isp_templates (settings_isp_templates)
  def create
    authorize IspTemplate

    isp_template = IspTemplate.new(isp_template_params)
    if isp_template.position.blank? || isp_template.position.zero?
      isp_template.position = IspTemplate.maximum(:position).to_i + 1
    end

    if isp_template.save
      redirect_to settings_isp_templates_path, notice: t("templates.controllers.notices.created", model: IspTemplate.model_name.human)
    else
      redirect_to new_settings_isp_template_path, inertia: { errors: isp_template.errors }
    end
  end

  # @route PATCH /settings/isp_templates/:slug (settings_isp_template)
  # @route PUT /settings/isp_templates/:slug (settings_isp_template)
  def update
    isp_template = find_isp_template
    authorize isp_template

    if isp_template.update(isp_template_params)
      redirect_to settings_isp_templates_path, notice: t("templates.controllers.notices.updated", model: IspTemplate.model_name.human)
    else
      redirect_to edit_settings_isp_template_path(isp_template), inertia: { errors: isp_template.errors }
    end
  end

  # @route DELETE /settings/isp_templates/:slug (settings_isp_template)
  def destroy
    isp_template = find_isp_template
    authorize isp_template

    case isp_template.remove
    when :destroyed
      redirect_to settings_isp_templates_path, notice: t("templates.controllers.notices.destroyed", model: IspTemplate.model_name.human)
    when :archived
      redirect_to settings_isp_templates_path, notice: t("isp_templates.notices.archived", name: isp_template.name)
    else
      redirect_to settings_isp_templates_path, alert: isp_template.errors.full_messages.to_sentence
    end
  end

  private

  def find_isp_template
    IspTemplate.friendly.find(params.expect(:slug))
  end

  def isp_template_params
    params.expect(isp_template: [
      :name,
      :description,
      :review_cadence,
      :active,
      :position,
      { isp_template_objectives_attributes: [[:id, :title, :category, :description, :position, :_destroy]] },
    ])
  end
end
