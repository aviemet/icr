# frozen_string_literal: true

module Payroll
  module WorkIntervalCollectors
    class ScheduledShifts < WorkIntervalCollector
      def intervals_for(pay_period:, employee_ids:, range_start: nil, range_end: nil)
        return [] if employee_ids.empty?

        range_start ||= pay_period.starts_at
        range_end ||= pay_period.ends_at
        intervals_from(candidate_shifts(range_start, range_end, employee_ids), range_start, range_end)
      end

      def intervals_for_clients(client_ids:, range_start:, range_end:)
        return [] if client_ids.empty?

        intervals_from(client_shifts(range_start, range_end, client_ids), range_start, range_end)
      end

      private

      def intervals_from(shifts, range_start, range_end)
        rows = shifts.flat_map { |shift| occurrences_for(shift, range_start, range_end) }
          .sort_by { |row| [row.starts_at, row.id.to_s] }
        Payroll::ShiftOccurrence.preload_approvals!(rows)
        Payroll::ShiftOccurrence.preload_overrides!(rows)
        rows.flat_map { |row| work_intervals_for(row, range_start, range_end) }
      end

      def candidate_shifts(range_start, range_end, employee_ids)
        Shift
          .where(employee_id: employee_ids, calendar_event_id: event_ids_for(range_start, range_end))
          .includes(
            :service_type,
            :time_off_request,
            :clock_entry,
            calendar_event: [:clients, :recurring_patterns, :event_exceptions],
          )
      end

      def client_shifts(range_start, range_end, client_ids)
        shift_ids = Shift
          .assigned
          .where(calendar_event_id: event_ids_for(range_start, range_end))
          .joins(calendar_event: :event_participants)
          .where(event_participants: { participant_type: "Client", participant_id: client_ids })
          .distinct
          .select(:id)

        Shift
          .where(id: shift_ids)
          .includes(
            :service_type,
            :time_off_request,
            :clock_entry,
            calendar_event: [:clients, :recurring_patterns, :event_exceptions],
          )
      end

      def event_ids_for(range_start, range_end)
        Calendar::Event.for_schedule_range(range_start, range_end).select(:id)
      end

      def occurrences_for(shift, range_start, range_end)
        return [] if shift.calendar_event.blank?

        shift.calendar_event.occurrences_in(range_start, range_end).map do |occurrence|
          Payroll::ShiftOccurrence.new(shift, occurrence)
        end
      end

      def work_intervals_for(row, range_start, range_end)
        slug = row.service_type&.slug
        leave_kind = TimeOff::LeaveKind.from_slug(slug)
        request = leave_kind.present? ? row.time_off_request : nil

        if request&.hours_per_day.present?
          leave_day_intervals(row, request, leave_kind, range_start, range_end)
        else
          clock_entry = row.clock_entry
          interval_starts_at = clock_entry&.complete_interval? ? clock_entry.effective_starts_at : row.starts_at
          interval_ends_at = clock_entry&.complete_interval? ? clock_entry.effective_ends_at : row.ends_at

          [
            WorkInterval.new(
              id: row.id,
              employee_id: row.employee_id,
              starts_at: interval_starts_at,
              ends_at: interval_ends_at,
              service_type: row.service_type,
              ihss: row.ihss,
              ihss_hours: row.ihss_hours,
              client_ids: row.calendar_event.clients.map(&:id),
              leave_kind: leave_kind,
            ),
          ]
        end
      end

      def leave_day_intervals(row, request, leave_kind, range_start, range_end)
        first_day = [request.starts_at.to_date, range_start.to_date].max
        last_day = [request.ends_at.to_date, range_end.to_date].min
        return [] if first_day > last_day

        hours_per_day = request.hours_per_day.to_f
        client_ids = row.calendar_event.clients.map(&:id)

        (first_day..last_day).map do |date|
          day_start = Time.zone.local(date.year, date.month, date.day, 0, 0, 0)
          WorkInterval.new(
            id: "#{row.id}:#{date}",
            employee_id: row.employee_id,
            starts_at: day_start,
            ends_at: day_start + hours_per_day.hours,
            service_type: row.service_type,
            ihss: false,
            ihss_hours: nil,
            client_ids: client_ids,
            leave_kind: leave_kind,
          )
        end
      end
    end
  end
end
