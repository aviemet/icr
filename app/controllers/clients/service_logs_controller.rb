class Clients::ServiceLogsController < Clients::BaseController
  before_action :authorize_client_update!

  expose :service_log, model: Client::ServiceLog, scope: -> { client.service_logs }

  strong_params :service_log, permit: [
    :log_type,
    :occurred_on,
    :title,
    :status,
    :follow_up_on,
    :summary,
    :action_items,
  ]

  # @route POST /clients/:client_slug/service_logs (client_service_logs)
  def create
    service_log.assign_attributes(service_log_params)
    if service_log.save
      redirect_to_client_tab("care", section: "service_planning", notice: t("templates.controllers.notices.created", model: "Service Log"))
    else
      redirect_to_client_tab("care", section: "service_planning", inertia: { errors: service_log.errors })
    end
  end

  # @route PATCH /clients/:client_slug/service_logs/:id (client_service_log)
  # @route PUT /clients/:client_slug/service_logs/:id (client_service_log)
  def update
    if service_log.update(service_log_params)
      redirect_to_client_tab("care", section: "service_planning", notice: t("templates.controllers.notices.updated", model: "Service Log"))
    else
      redirect_to_client_tab("care", section: "service_planning", inertia: { errors: service_log.errors })
    end
  end

  # @route DELETE /clients/:client_slug/service_logs/:id (client_service_log)
  def destroy
    service_log.destroy!
    redirect_to_client_tab("care", section: "service_planning", notice: t("templates.controllers.notices.destroyed", model: "Service Log"))
  end
end
