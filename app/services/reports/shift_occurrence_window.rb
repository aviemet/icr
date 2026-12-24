# frozen_string_literal: true

module Reports
  class ShiftOccurrenceWindow
    PRELOADS = [
      :service_type,
      :shift_notes,
      { employee: :person },
      { calendar_event: [:recurring_patterns, :event_exceptions, { clients: [:person, :regional_center, { current_manager: :person }] }] },
    ].freeze

    def self.call(date_range, shifts: Shift.all)
      new(date_range, shifts: shifts).call
    end

    def self.bounds(date_range)
      [date_range.begin.in_time_zone.beginning_of_day, date_range.end.in_time_zone.end_of_day]
    end

    def initialize(date_range, shifts:)
      @range_start, @range_end = self.class.bounds(date_range)
      @shifts = shifts
    end

    def call
      event_ids = Calendar::Event.for_schedule_range(@range_start, @range_end).select(:id)
      rows = @shifts.where(calendar_event_id: event_ids).includes(*PRELOADS).flat_map { |shift|
        shift.calendar_event.occurrences_in(@range_start, @range_end).map { |occurrence|
          Payroll::ShiftOccurrence.new(shift, occurrence)
        }
      }
      rows = rows.select { |row| row.starts_at < @range_end && row.ends_at > @range_start }
        .sort_by { |row| [row.starts_at, row.id.to_s] }
      Payroll::ShiftOccurrence.preload_approvals!(rows)
      Payroll::ShiftOccurrence.preload_overrides!(rows)
    end
  end
end
