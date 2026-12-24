class Clients::HealthPassportsController < Clients::BaseController
  include ReportExportDelivery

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
    deliver_report_export("client-health-passport", params: { "client_id" => client.id }, failure_path: client_path(client))
  end

  private

  def assignable_matching_tags(tag_ids)
    MatchingTag.assignable_for(client.matching_tags, Array(tag_ids).compact_blank)
  end
end
