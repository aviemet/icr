class ShiftTemplateApplicator
  class << self
    def apply(shift_template, week_starts:, scheduling_explanation: nil, created_by: nil)
      return false unless shift_template
      return false if week_starts.blank?
      return false if shift_template.check_conflicts.any?

      dates = Array(week_starts).map(&:to_date)
      drafts = draft_entries(shift_template, dates)
      alerts_by_index = drafts.map { |draft| preview_for(draft) }
      if alerts_by_index.any?(&:any?) && scheduling_explanation.to_s.strip.blank?
        return false
      end

      ApplicationRecord.transaction do
        drafts.each_with_index do |draft, index|
          event = Calendar::Event.create!(
            starts_at: draft[:starts_at],
            ends_at: draft[:ends_at],
            event_participants_attributes: [{ participant: shift_template.client }],
            shift_attributes: {
              employee: draft[:employee],
              service_type: draft[:service_type],
            },
          )
          alerts = alerts_by_index[index]
          next if alerts.empty? || created_by.blank?

          Shifts::SchedulingNotices.record!(
            shift: event.shift,
            explanation: scheduling_explanation,
            created_by: created_by,
            alerts: alerts,
          )
        end
      end

      true
    rescue ActiveRecord::RecordInvalid
      false
    end

    private

    def draft_entries(shift_template, dates)
      dates.flat_map do |start_date|
        week_start = start_date.beginning_of_week
        shift_template.shift_template_entries.map do |template_entry|
          shift_date = (week_start + template_entry.day_of_week.days).in_time_zone
          {
            employee: template_entry.employee,
            service_type: template_entry.service_type,
            starts_at: shift_date.change(
              hour: template_entry.starts_at.hour,
              min: template_entry.starts_at.min,
            ),
            ends_at: shift_date.change(
              hour: template_entry.ends_at.hour,
              min: template_entry.ends_at.min,
            ),
            client_ids: [shift_template.client_id],
          }
        end
      end
    end

    def preview_for(draft)
      return [] if draft[:employee].blank?

      Shifts::SchedulingNotices.preview(
        employee_id: draft[:employee].id,
        starts_at: draft[:starts_at],
        ends_at: draft[:ends_at],
        service_type_id: draft[:service_type]&.id,
        client_ids: draft[:client_ids],
      ).alerts
    end
  end
end
