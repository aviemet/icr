class Clients::EmergencyPlansController < Clients::BaseController
  NULLABLE_BOOLEANS = %i[
    ambulatory
    verbal
    can_provide_basic_first_aid
    can_hear_fire_alarm
    can_use_appliances_safely
    can_access_911
    can_access_emergency_number
    adaptive_equipment_portable
    end_of_life_paperwork_on_file
  ].freeze

  strong_params :emergency_plan, permit: [
    :annual_review_month,
    :reviewed_on,
    :ambulatory,
    :verbal,
    :can_provide_basic_first_aid,
    :can_hear_fire_alarm,
    :can_use_appliances_safely,
    :can_access_911,
    :can_access_emergency_number,
    :adaptive_equipment_portable,
    :end_of_life_paperwork_on_file,
    :include_office_emergency_number,
    :adaptive_equipment_needs,
    :adaptive_equipment_portable_explain,
    :appliances_explain,
    :personal_care_needs,
    :physical_mental_health_info,
    :directions_to_home,
    :designated_meeting_place,
    :fire_extinguisher_location,
    :fire_extinguisher_tested_by,
    :home_log_location,
    :first_aid_supplies_location,
    :other_pertinent_info,
    :other_evacuation_info,
    :regional_center_contact_name,
    :regional_center_contact_phone,
    :household_safety_explain,
    :emergency_contact_1_id,
    :emergency_contact_2_id,
    :evacuation_contact_1_id,
    :evacuation_contact_2_id,
    :physician_id,
    :agency_contact_employee_id,
    { quarterly_review_months: [] },
    responses_attributes: [
      :id, :kind, :label, :description, :position, :_destroy,
    ],
  ]

  # @route PATCH /clients/:client_slug/emergency_plan (client_emergency_plan)
  # @route PUT /clients/:client_slug/emergency_plan (client_emergency_plan)
  def update
    authorize_client_update!
    emergency_plan = client.emergency_plan || client.build_emergency_plan

    if emergency_plan.update(normalized_emergency_plan_params)
      redirect_to_client_tab("care", section: "emergency",
        notice: t("templates.controllers.notices.updated", model: "Emergency Assistance Plan"),)
    else
      redirect_to_client_tab("care", section: "emergency",
        inertia: { errors: emergency_plan.errors },)
    end
  end

  # @route GET /clients/:slug/emergency_plan (emergency_plan_pdf_client)
  def show_pdf
    send_plan_pdf("client-emergency-assistance-plan")
  end

  # @route GET /clients/:slug/emergency_plan_card (emergency_plan_card_client)
  def card_pdf
    send_plan_pdf("client-emergency-assistance-card")
  end

  private

  def normalized_emergency_plan_params
    attributes = emergency_plan_params.to_h
    NULLABLE_BOOLEANS.each do |field|
      attributes[field] = nil if attributes[field] == ""
    end
    attributes[:annual_review_month] = nil if attributes[:annual_review_month].blank?
    attributes
  end

  def send_plan_pdf(definition_slug)
    report_request = Reports::SyncExport.call(
      definition_slug: definition_slug,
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
end
