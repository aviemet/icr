class Clients::SopGuidesController < Clients::BaseController
  before_action :authorize_client_update!

  strong_params :sop_guide, permit: [
    :reviewed_on,
    :routines,
    :transfers,
    :devices,
    :emergency_packs,
    :additional_notes,
  ]

  # @route PATCH /clients/:client_slug/sop_guide (client_sop_guide)
  # @route PUT /clients/:client_slug/sop_guide (client_sop_guide)
  def update
    sop_guide = client.sop_guide || client.build_sop_guide

    if sop_guide.update(sop_guide_params)
      redirect_to_client_tab("care", section: "service_planning", notice: t("templates.controllers.notices.updated", model: "Attendant SOP Guide"))
    else
      redirect_to_client_tab("care", section: "service_planning", inertia: { errors: sop_guide.errors })
    end
  end
end
