class Clients::HealthPassportsController < Clients::BaseController
  strong_params :health_passport, permit: [
    :adls,
    :adaptive_supports,
    :behavior_supports,
    :routines,
    :risk_flags,
    :distress_signs,
    :reviewed_on,
    { matching_tag_ids: [] },
    adl_entries_attributes: [
      :id, :activity, :assistance_level, :equipment, :notes, :_destroy,
    ],
  ]

  # @route PATCH /clients/:client_slug/health_passport (client_health_passport)
  # @route PUT /clients/:client_slug/health_passport (client_health_passport)
  def update
    authorize_client_update!
    health_passport = client.health_passport || client.build_health_passport
    attributes = health_passport_params.to_h
    tag_ids = attributes.delete("matching_tag_ids")

    saved = ActiveRecord::Base.transaction do
      raise ActiveRecord::Rollback unless health_passport.update(attributes)

      client.matching_tags = assignable_matching_tags(tag_ids) unless tag_ids.nil?
      true
    end

    if saved
      redirect_to_client_tab("care", section: "health_passport",
        notice: t("templates.controllers.notices.updated", model: "Health Passport"),)
    else
      redirect_to_client_tab("care", section: "health_passport",
        inertia: { errors: health_passport.errors },)
    end
  end

  # @route GET /clients/:slug/health_passport (health_passport_pdf_client)
  def show_pdf
    report_request = Reports::SyncExport.call(
      definition_slug: "client-health-passport",
      user: current_user,
      params: { "client_id" => client.id },
    )

    unless report_request.status == "complete" && report_request.file.attached?
      redirect_to client_path(client), alert: t("reports.export_failed")
      return
    end

    report_request.record_download!(user: current_user, request: request)
    send_data(
      report_request.file.download,
      filename: report_request.file.filename.to_s,
      type: report_request.file.content_type,
      disposition: "attachment",
    )
  end

  private

  def assignable_matching_tags(tag_ids)
    MatchingTag.assignable_for(client.matching_tags, Array(tag_ids).compact_blank)
  end
end
