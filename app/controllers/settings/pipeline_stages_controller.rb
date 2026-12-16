class Settings::PipelineStagesController < ApplicationController
  include SettingsAccess

  # @route GET /settings/pipeline_stages (settings_pipeline_stages)
  def index
    authorize Employee::PipelineStage

    render inertia: "Settings/PipelineStages", props: {
      pipeline_stages: -> { policy_scope(Employee::PipelineStage).ordered.render(:index) },
    }
  end

  # @route POST /settings/pipeline_stages (settings_pipeline_stages)
  def create
    authorize Employee::PipelineStage

    pipeline_stage = Employee::PipelineStage.new(pipeline_stage_params)
    if pipeline_stage.position.blank? || pipeline_stage.position.zero?
      pipeline_stage.position = Employee::PipelineStage.maximum(:position).to_i + 1
    end
    pipeline_stage.system = false

    if pipeline_stage.save
      redirect_to settings_pipeline_stages_path,
        notice: t("templates.controllers.notices.created", model: Employee::PipelineStage.model_name.human)
    else
      redirect_to settings_pipeline_stages_path, inertia: { errors: pipeline_stage.errors }
    end
  end

  # @route PATCH /settings/pipeline_stages/:slug (settings_pipeline_stage)
  # @route PUT /settings/pipeline_stages/:slug (settings_pipeline_stage)
  def update
    pipeline_stage = find_pipeline_stage
    authorize pipeline_stage

    if pipeline_stage.update(pipeline_stage_params)
      redirect_to settings_pipeline_stages_path,
        notice: t("templates.controllers.notices.updated", model: Employee::PipelineStage.model_name.human)
    else
      redirect_to settings_pipeline_stages_path, inertia: { errors: pipeline_stage.errors }
    end
  end

  # @route DELETE /settings/pipeline_stages/:slug (settings_pipeline_stage)
  def destroy
    pipeline_stage = find_pipeline_stage
    authorize pipeline_stage

    case pipeline_stage.remove
    when :destroyed
      redirect_to settings_pipeline_stages_path,
        notice: t("templates.controllers.notices.destroyed", model: Employee::PipelineStage.model_name.human)
    when :archived
      redirect_to settings_pipeline_stages_path,
        notice: t("pipeline_stages.notices.archived", name: pipeline_stage.name)
    else
      redirect_to settings_pipeline_stages_path, alert: pipeline_stage.errors.full_messages.to_sentence
    end
  end

  private

  def find_pipeline_stage
    Employee::PipelineStage.friendly.find(params.expect(:slug))
  end

  def pipeline_stage_params
    params.expect(pipeline_stage: [:name, :active, :position])
  end
end
