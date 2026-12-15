# frozen_string_literal: true

class Api::ScheduleAlertsController < Api::ApiController
  # @route POST /api/schedule_alerts (api_schedule_alerts)
  def create
    authorize Calendar::Event.new, :create?

    result = Shifts::SchedulingNotices.preview(**preview_attrs)
    render json: {
      alerts: result.alerts,
      requires_explanation: result.requires_explanation,
    }
  end

  private

  def preview_attrs
    event = params[:calendar_event].presence || params
    shift = event[:shift_attributes].presence || {}
    participants = Array(event[:event_participants_attributes])
    client_ids = participants.filter_map { |row|
      next unless row[:participant_type].to_s == "Client"

      row[:participant_id]
    }

    {
      employee_id: shift[:employee_id],
      starts_at: event[:starts_at],
      ends_at: event[:ends_at],
      service_type_id: resolve_service_type_id(shift),
      client_ids: client_ids,
      exclude_event_id: params[:exclude_event_id].presence || event[:id],
      exclude_shift_id: params[:exclude_shift_id].presence || shift[:id],
      ihss: shift[:ihss],
      ihss_hours: shift[:ihss_hours],
    }
  end

  def resolve_service_type_id(shift)
    id_or_slug = shift[:service_type_id].presence
    return if id_or_slug.blank?

    ServiceType.resolve_assignable(id_or_slug)&.id
  end
end
