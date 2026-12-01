class CaseloadsController < ApplicationController
  expose :clients_manager, model: ClientsManager

  strong_params :clients_manager, permit: [:client_id, :manager_id, :starts_at, :ends_at]

  # @route GET /caseloads (caseloads)
  def index
    authorize ClientsManager

    payload = Caseloads::IndexQuery.call

    render inertia: "Caseloads/Index", props: {
      facilitators: -> { payload.facilitators.map { |employee| Caseloads::FacilitatorSerializer.render(employee) } },
      assignments: -> { payload.assignments.map { |row| Caseloads::AssignmentSerializer.render(row) } },
      clients: -> { payload.clients.map { |client| Caseloads::ClientSerializer.render(client) } },
      unassigned_clients: -> {
        payload.unassigned_clients.map { |client| Caseloads::ClientSerializer.render(client) }
      },
      client_ids_by_facilitator: -> { payload.client_ids_by_facilitator },
      caseload_counts: -> { payload.caseload_counts },
      facilitator_count: -> { payload.facilitator_count },
      clients_on_caseload_count: -> { payload.clients_on_caseload_count },
      unassigned_count: -> { payload.unassigned_count },
    }
  end

  # @route POST /caseloads (caseloads)
  def create
    authorize ClientsManager

    clients_manager.assign_attributes(clients_manager_params.except(:ends_at))

    if clients_manager.save
      redirect_to caseloads_path, notice: t("templates.controllers.notices.created", model: "Caseload assignment")
    else
      redirect_to caseloads_path, alert: clients_manager.errors.full_messages.to_sentence
    end
  end

  # @route PATCH /caseloads/:id (caseload)
  # @route PUT /caseloads/:id (caseload)
  def update
    authorize clients_manager

    new_manager_id = params.dig(:clients_manager, :manager_id)

    result = if new_manager_id.present?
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
      redirect_to caseloads_path, notice: t("templates.controllers.notices.updated", model: "Caseload assignment")
    else
      redirect_to caseloads_path, alert: result.error_message
    end
  end
end
