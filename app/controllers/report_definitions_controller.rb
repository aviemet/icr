# frozen_string_literal: true

class ReportDefinitionsController < ApplicationController
  RECENT_RUN_LIMIT = 8
  DEFINITION_RECENT_RUN_LIMIT = 5

  expose :report_definition, id: -> { params[:slug] }, find_by: :slug

  # @route GET /reports (report_definitions)
  def index
    authorize ReportDefinition

    runnable_ids = ReportDefinitionPolicy::Scope.new(current_user, ReportDefinition.system_reports).runnable_ids

    render inertia: "Reports/Index", props: {
      report_definitions: -> { ReportDefinition.where(id: runnable_ids).order(:name).render(:index) },
      recent_runs: -> { own_runs.limit(RECENT_RUN_LIMIT).render(:index) },
    }
  end

  # @route GET /reports/:slug (report_definition)
  def show
    authorize report_definition

    render inertia: "Reports/Show", props: {
      report_definition: -> { report_definition.render(:show) },
      recent_runs: -> {
        own_runs.where(report_definition: report_definition).limit(DEFINITION_RECENT_RUN_LIMIT).render(:index)
      },
    }
  end

  private

  def own_runs
    policy_scope(ReportRequest)
      .where(requested_by: current_user)
      .includes_associated
      .recent_first
  end
end
