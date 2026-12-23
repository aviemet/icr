class Mar::OversightController < Mar::BaseController
  # @route GET /mar (mar_oversight)
  def index
    authorize Mar::Administration, :oversee?

    tab = Mar::OversightQueues::TABS.include?(params[:tab]) ? params[:tab] : "overdue"
    can_view_all = Mar::Access.new(current_user).agency_wide?
    queues = Mar::OversightQueues.for(current_user, caseload: params[:caseload])

    render inertia: "Operations/Mar/Oversight", props: {
      tab: -> { tab },
      counts: -> { queues.counts },
      rows: -> { queues.rows(tab) },
      caseload_only: -> { queues.caseload_only },
      can_view_all: -> { can_view_all },
      can_file_incident: -> { policy(IncidentReport).create? },
      can_adjust: -> { policy(Mar::InventoryEntry).adjust? },
      witness_options: -> { Mar::WitnessOptions.call(exclude: current_employee).render(:member) },
      step_up: -> { step_up.payload },
    }
  end
end
