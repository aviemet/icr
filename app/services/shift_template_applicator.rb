class ShiftTemplateApplicator
  Preview = Struct.new(:alerts, :requires_explanation, keyword_init: true)

  class << self
    def apply(shift_template, week_starts:, scheduling_explanation: nil, created_by: nil)
      return false unless shift_template
      return false if week_starts.blank?
      return false if shift_template.check_conflicts.any?

      dates = Array(week_starts).map { |value| value.to_date.beginning_of_week(Setting.calendar_week_start_day) }.uniq
      return false if dates.any? { |week_start| week_blocked?(shift_template, week_start) }

      preview_result = preview(shift_template, week_starts: dates)
      if preview_result.requires_explanation && scheduling_explanation.to_s.strip.blank?
        return false
      end

      drafts = draft_entries(shift_template, dates)
      ApplicationRecord.transaction do
        created_shifts = drafts.filter_map do |draft|
          next if matching_existing_shift?(draft)

          event = Calendar::Event.create!(
            starts_at: draft[:starts_at],
            ends_at: draft[:ends_at],
            event_participants_attributes: draft[:clients].map { |participant| { participant: participant } },
            shift_attributes: {
              employee: draft[:employee],
              service_type: draft[:service_type],
            },
          )
          event.shift
        end

        record_overtime_notices!(
          created_shifts: created_shifts,
          preview_result: preview_result,
          scheduling_explanation: scheduling_explanation,
          created_by: created_by,
        )
      end

      true
    rescue ActiveRecord::RecordInvalid
      false
    end

    def preview(shift_template, week_starts:)
      empty = Preview.new(alerts: [], requires_explanation: false)
      return empty unless shift_template
      return empty if week_starts.blank?
      return empty if shift_template.check_conflicts.any?

      dates = Array(week_starts).map { |value| value.to_date.beginning_of_week(Setting.calendar_week_start_day) }.uniq
      return empty if dates.any? { |week_start| week_blocked?(shift_template, week_start) }

      drafts = draft_entries(shift_template, dates)
      gap_alerts = drafts.flat_map { |draft| gap_alerts_for(draft) }
      overtime_alerts = overtime_alerts_for(drafts)
      Preview.new(
        alerts: gap_alerts + overtime_alerts,
        requires_explanation: overtime_alerts.any?,
      )
    end

    def week_has_shifts?(client, week_start)
      week_start = company_week_start(week_start)
      range_start = week_start.in_time_zone.beginning_of_day
      range_end = week_start.end_of_week(Setting.calendar_week_start_day).in_time_zone.end_of_day
      event_ids = client.schedule_events_between(range_start, range_end).reselect("calendar_events.id")
      Calendar::Event.where(id: event_ids).joins(:shift).exists?
    end

    def week_blocked?(shift_template, week_start)
      blocking_events(shift_template, company_week_start(week_start)).any?
    end

    private

    def company_week_start(week_start)
      week_start.to_date.beginning_of_week(Setting.calendar_week_start_day)
    end

    def blocking_events(shift_template, week_start)
      range_start = week_start.in_time_zone.beginning_of_day
      range_end = week_start.end_of_week(Setting.calendar_week_start_day).in_time_zone.end_of_day
      covered_clients(shift_template).flat_map do |client|
        event_ids = client.schedule_events_between(range_start, range_end).reselect("calendar_events.id")
        Calendar::Event.where(id: event_ids).joins(:shift).includes(:shift, :clients).to_a
      end.uniq.reject { |event| incoming_wrap_tail?(shift_template, event, week_start) }
    end

    def incoming_wrap_tail?(shift_template, event, week_start)
      return false if event.starts_at.blank? || event.ends_at.blank?
      return false unless event.starts_at < week_start.in_time_zone.beginning_of_day
      return false unless event.ends_at > week_start.in_time_zone.beginning_of_day

      wrap_entry = wrapping_entry(shift_template, week_start)
      return false unless wrap_entry

      expected_start, expected_end = wrap_window(wrap_entry, week_start)
      event.starts_at == expected_start &&
        event.ends_at == expected_end &&
        event.shift&.employee_id == wrap_entry.employee_id &&
        event.shift&.service_type_id == wrap_entry.service_type_id &&
        event.clients.map { |client| client.id.to_s }.sort == entry_client_ids(wrap_entry)
    end

    def wrapping_entry(shift_template, week_start)
      last_wday = (week_start - 1.day).wday
      shift_template.shift_template_entries.find do |entry|
        entry.day_of_week == last_wday && entry.overnight? && wraps_week_boundary?(entry, week_start)
      end
    end

    def wraps_week_boundary?(entry, week_start)
      _expected_start, expected_end = wrap_window(entry, week_start)
      expected_end > week_start.in_time_zone.beginning_of_day
    end

    def wrap_window(entry, week_start)
      previous_day = (week_start - 1.day).in_time_zone
      starts_at = previous_day.change(hour: entry.starts_at.hour, min: entry.starts_at.min)
      ends_at = previous_day.change(hour: entry.ends_at.hour, min: entry.ends_at.min)
      ends_at += 1.day if entry.overnight?
      [starts_at, ends_at]
    end

    def matching_existing_shift?(draft)
      event = Calendar::Event
        .joins(:shift)
        .includes(:clients)
        .find_by(
          starts_at: draft[:starts_at],
          ends_at: draft[:ends_at],
          shifts: {
            employee_id: draft[:employee].id,
            service_type_id: draft[:service_type]&.id,
          },
        )
      return false if event.blank?

      event.clients.map { |client| client.id.to_s }.sort == draft[:client_ids].map(&:to_s).sort
    end

    def covered_clients(shift_template)
      ids = shift_template.shift_template_entries.flat_map { |entry| entry_client_ids(entry) }.uniq
      return shift_template.covered_clients if ids.empty?

      Client.where(id: ids).to_a
    end

    def draft_entries(shift_template, dates)
      dates.flat_map do |week_start|
        shift_template.shift_template_entries.map do |template_entry|
          offset = (template_entry.day_of_week - week_start.wday) % 7
          shift_date = (week_start + offset.days).in_time_zone
          starts_at = shift_date.change(
            hour: template_entry.starts_at.hour,
            min: template_entry.starts_at.min,
          )
          ends_at = shift_date.change(
            hour: template_entry.ends_at.hour,
            min: template_entry.ends_at.min,
          )
          ends_at += 1.day if template_entry.overnight?
          clients = template_entry.clients.to_a
          clients = shift_template.covered_clients if clients.empty?
          {
            employee: template_entry.employee,
            service_type: template_entry.service_type,
            starts_at: starts_at,
            ends_at: ends_at,
            clients: clients,
            client_ids: clients.map(&:id),
          }
        end
      end
    end

    def entry_client_ids(entry)
      ids = entry.client_ids.presence || entry.clients.map(&:id)
      Array(ids).map(&:to_s).sort
    end

    def gap_alerts_for(draft)
      Shifts::SchedulingNotices.preview(
        employee_id: draft[:employee].id,
        starts_at: draft[:starts_at],
        ends_at: draft[:ends_at],
        service_type_id: draft[:service_type]&.id,
        client_ids: draft[:client_ids],
        ihss: false,
      ).alerts.select { |alert| alert[:kind] == "gap" }.map do |alert|
        alert.merge(
          employee_id: draft[:employee].id,
          employee_name: draft[:employee].name,
        )
      end
    end

    def overtime_alerts_for(drafts)
      drafts.group_by { |draft| draft[:employee] }.flat_map do |employee, employee_drafts|
        payloads = employee_drafts.map do |draft|
          {
            employee_id: employee.id,
            starts_at: draft[:starts_at],
            ends_at: draft[:ends_at],
            service_type_id: draft[:service_type]&.id,
            client_ids: draft[:client_ids],
            ihss: false,
          }
        end

        Shifts::OvertimeImpact.warnings_for_drafts(payloads).map do |warning|
          serialize_overtime(warning, employee)
        end
      end
    end

    def serialize_overtime(warning, employee)
      {
        kind: "overtime",
        employee_id: employee&.id,
        employee_name: employee&.name,
        overtime_hours: warning.overtime_hours,
        double_time_hours: warning.double_time_hours,
        baseline_overtime_hours: warning.baseline_overtime_hours,
        baseline_double_time_hours: warning.baseline_double_time_hours,
        explanation: warning.explanation,
      }
    end

    def record_overtime_notices!(created_shifts:, preview_result:, scheduling_explanation:, created_by:)
      return if created_by.blank?
      return unless preview_result.requires_explanation

      overtime_alerts = preview_result.alerts.select { |alert| alert[:kind] == "overtime" }
      overtime_alerts.each do |alert|
        shift = created_shifts.find { |created| created.employee_id.to_s == alert[:employee_id].to_s }
        next if shift.blank?

        Shifts::SchedulingNotices.record!(
          shift: shift,
          explanation: scheduling_explanation,
          created_by: created_by,
          alerts: [alert],
        )
      end
    end
  end
end
