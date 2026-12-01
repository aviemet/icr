class Clients::ManagersController < Clients::BaseController
  expose :clients_manager, model: ClientsManager, scope: -> { client.clients_managers }

  strong_params :clients_manager, permit: [:manager_id, :starts_at, :ends_at]

  # @route POST /clients/:client_slug/managers (client_managers)
  def create
    authorize_client_update!

    if client.clients_managers.active.exists?
      redirect_to_client_tab(
        "care",
        alert: I18n.t("activerecord.errors.models.clients_manager.attributes.client_id.already_has_facilitator"),
      )
      return
    end

    clients_manager.assign_attributes(clients_manager_params.except(:ends_at).merge(client: client))

    if clients_manager.save
      redirect_to_client_tab("care", notice: t("templates.controllers.notices.created", model: "Facilitator"))
    else
      redirect_to_client_tab("care", alert: clients_manager.errors.full_messages.to_sentence)
    end
  end

  # @route PATCH /clients/:client_slug/managers/:id (client_manager)
  # @route PUT /clients/:client_slug/managers/:id (client_manager)
  def update
    authorize_client_update!

    new_manager_id = params.dig(:clients_manager, :manager_id)

    result = if new_manager_id.present? && new_manager_id.to_s != clients_manager.manager_id.to_s
               Caseloads::Reassign.call(
                 assignment: clients_manager,
                 new_manager_id: new_manager_id,
                 ends_at: params.dig(:clients_manager, :ends_at),
                 starts_at: params.dig(:clients_manager, :starts_at),
               )
             else
               Caseloads::EndAssignment.call(
                 assignment: clients_manager,
                 ends_at: params.dig(:clients_manager, :ends_at),
               )
             end

    if result.success?
      redirect_to_client_tab("care", notice: t("templates.controllers.notices.updated", model: "Facilitator"))
    else
      redirect_to_client_tab("care", alert: result.error_message)
    end
  end

  # @route DELETE /clients/:client_slug/managers/:id (client_manager)
  def destroy
    authorize_client_update!

    result = Caseloads::EndAssignment.call(assignment: clients_manager)

    if result.success?
      redirect_to_client_tab("care", notice: t("templates.controllers.notices.destroyed", model: "Facilitator"))
    else
      redirect_to_client_tab("care", alert: result.error_message)
    end
  end
end
