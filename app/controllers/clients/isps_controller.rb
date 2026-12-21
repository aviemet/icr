class Clients::IspsController < Clients::BaseController
  before_action :authorize_client_update!

  expose :isp, model: Client::Isp, scope: -> { client.isps }

  strong_params :isp, permit: [
    :isp_template_id,
    :title,
    :status,
    :starts_on,
    :ends_on,
    :review_cadence,
    :next_review_on,
    :person_centered_summary,
    :strengths_and_preferences,
    :notes,
    { objectives_attributes: [:id, :title, :category, :status, :target_date, :position, :description, :progress_notes, :_destroy] },
    { reviews_attributes: [:id, :reviewed_on, :quarter_label, :status, :next_review_on, :summary, :attendees, :_destroy] },
  ]

  def create
    isp.assign_attributes(isp_params)
    if isp.save
      redirect_to_client_tab("care", section: "isp", notice: t("templates.controllers.notices.created", model: "ISP"))
    else
      redirect_to_client_tab("care", section: "isp", inertia: { errors: isp.errors })
    end
  end

  def update
    if isp.update(isp_params)
      redirect_to_client_tab("care", section: "isp", notice: t("templates.controllers.notices.updated", model: "ISP"))
    else
      redirect_to_client_tab("care", section: "isp", inertia: { errors: isp.errors })
    end
  end

  def destroy
    isp.destroy!
    redirect_to_client_tab("care", section: "isp", notice: t("templates.controllers.notices.destroyed", model: "ISP"))
  end
end
