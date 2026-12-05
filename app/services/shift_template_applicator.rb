class ShiftTemplateApplicator
  class << self
    def apply(shift_template, week_starts:)
      return false unless shift_template
      return false if week_starts.blank?
      return false if shift_template.check_conflicts.any?

      dates = Array(week_starts).map(&:to_date)

      ApplicationRecord.transaction do
        dates.each do |week_start|
          create_shifts_for_week(shift_template, week_start)
        end
      end

      true
    rescue ActiveRecord::RecordInvalid
      false
    end

    private

    def create_shifts_for_week(shift_template, start_date)
      week_start = start_date.beginning_of_week

      shift_template.shift_template_entries.each do |template_entry|
        shift_date = (week_start + template_entry.day_of_week.days).in_time_zone

        Calendar::Event.create!(
          starts_at: shift_date.change(
            hour: template_entry.starts_at.hour,
            min: template_entry.starts_at.min,
          ),
          ends_at: shift_date.change(
            hour: template_entry.ends_at.hour,
            min: template_entry.ends_at.min,
          ),
          event_participants_attributes: [{ participant: shift_template.client }],
          shift_attributes: {
            employee: template_entry.employee,
            service_type: template_entry.service_type,
          },
        )
      end
    end
  end
end
