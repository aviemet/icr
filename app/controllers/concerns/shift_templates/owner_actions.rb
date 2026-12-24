module ShiftTemplates::OwnerActions
  extend ActiveSupport::Concern

  included do
    strong_params :shift_template,
      permit: [
        :name,
        {
          shift_template_entries_attributes: [
            :id,
            :day_of_week,
            :starts_at,
            :ends_at,
            :employee_id,
            :service_type_id,
            :_destroy,
            { client_ids: [] },
          ],
        },
      ]
  end

  def preview
    authorize shift_template, :apply?

    result = ShiftTemplateApplicator.preview(shift_template, week_starts: parsed_week_starts)
    render json: {
      alerts: result.alerts,
      requires_explanation: result.requires_explanation,
    }
  end

  def apply
    authorize shift_template, :apply?

    week_starts = parsed_week_starts

    if week_starts.empty?
      redirect_to_schedule(alert: t("views.shift_templates.apply.weeks_required"))
      return
    end

    occupied_weeks = week_starts.select { |week_start|
      ShiftTemplateApplicator.week_blocked?(shift_template, week_start)
    }
    if occupied_weeks.any?
      redirect_to_schedule(alert: t("views.shift_templates.apply.occupied_week"))
      return
    end

    preview_result = ShiftTemplateApplicator.preview(shift_template, week_starts: week_starts)
    if preview_result.requires_explanation && params[:scheduling_explanation].to_s.strip.blank?
      redirect_to_schedule(alert: t("shifts.scheduling_notices.explanation_required"))
      return
    end

    if ShiftTemplateApplicator.apply(
      shift_template,
      week_starts:,
      scheduling_explanation: params[:scheduling_explanation],
      created_by: current_user,
      preview_result:,
    )
      session[:combine_offer] = combine_offer_payload
      redirect_to_schedule(notice: t("views.shift_templates.apply.success"))
    else
      redirect_to_schedule(alert: t("views.shift_templates.apply.failed"))
    end
  end

  private

  def parsed_week_starts
    Array(params[:week_starts]).filter_map { |value| Date.parse(value.to_s) rescue nil } # rubocop:disable Style/RescueModifier
      .map { |date| date.beginning_of_week(Setting.calendar_week_start_day) }
      .uniq
  end

  def resolved_shift_template_params
    attrs = shift_template_params.to_h
    entries = attrs["shift_template_entries_attributes"] || attrs[:shift_template_entries_attributes]
    return attrs if entries.blank?

    resolved_entries = Array(entries).map { |entry| resolve_entry_service_type(entry.to_h) }
    attrs.merge("shift_template_entries_attributes" => resolved_entries)
  end

  def resolve_entry_service_type(entry)
    id_or_slug = entry["service_type_id"].presence || entry[:service_type_id].presence
    return entry if id_or_slug.blank?

    service_type = ServiceType.resolve_assignable(id_or_slug, fallback_slug: "regular")
    entry.merge("service_type_id" => service_type&.id)
  end
end
