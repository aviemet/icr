# frozen_string_literal: true

class Shifts::Overlap
  def self.message_for(shift)
    new(shift).message
  end

  def initialize(shift)
    @shift = shift
  end

  def message
    event = shift.calendar_event
    return if shift.employee_id.blank?
    return if event.blank? || event.starts_at.blank? || event.ends_at.blank?

    lock_employee
    conflict = earliest_conflict(event)
    return if conflict.nil?

    sentence(conflict)
  end

  private

  attr_reader :shift

  def lock_employee
    return unless Shift.connection.transaction_open?

    hex = shift.employee_id.delete("-")
    key_one = hex[0, 8].to_i(16) & 0x7fffffff
    key_two = hex[8, 8].to_i(16) & 0x7fffffff
    Shift.connection.execute(
      Shift.sanitize_sql_array([
        "SELECT pg_advisory_xact_lock(?::int, ?::int)",
        key_one,
        key_two,
      ]),
    )
  end

  def earliest_conflict(event)
    range_start, range_end, others = comparison(event)
    candidate_occurrences = event.occurrences_in(range_start, range_end)
    return if candidate_occurrences.empty? || others.empty?

    expand_from = occurrence_window_start(range_start, others)
    overlapping = Calendar::Event.schedule_occurrences_in(
      others,
      range_start: expand_from,
      range_end: range_end,
    ).select { |other|
      candidate_occurrences.any? { |candidate|
        candidate.starts_at < other.ends_at && candidate.ends_at > other.starts_at
      }
    }
    return if overlapping.empty?

    earliest = overlapping.min_by(&:starts_at)
    extra_count = overlapping.map(&:master_id).uniq.size - 1
    { occurrence: earliest, extra_count: extra_count }
  end

  def comparison(event)
    range_start, range_end = initial_range(event)
    others = other_shift_events(range_start, range_end)
    range_end = extended_end(event, range_start, range_end, others)
    others = other_shift_events(range_start, range_end)
    grown = extended_end(event, range_start, range_end, others)
    if grown > range_end
      range_end = grown
      others = other_shift_events(range_start, range_end)
    end
    [range_start, range_end, others]
  end

  def initial_range(event)
    start_time = event.starts_at
    patterns = event.recurring_patterns.to_a
    return [start_time, event.ends_at] if patterns.empty?

    end_dates = patterns.filter_map(&:end_date)
    return [start_time, end_dates.min.in_time_zone.end_of_day] if end_dates.any?

    counts = patterns.filter_map { |pattern|
      pattern.max_occurrences if pattern.max_occurrences.to_i.positive?
    }
    if counts.any?
      span = cycle_length(patterns) * counts.min
      return [start_time, start_time + span + (event.ends_at - event.starts_at)]
    end

    [start_time, start_time + cycle_length(patterns) + 1.second]
  end

  def extended_end(event, range_start, range_end, others)
    return range_end unless open_ended?(event)

    others.reduce(range_end) do |ending, other|
      patterns = other.recurring_patterns.to_a
      next ending if patterns.empty?

      [ending, range_start + cycle_length(patterns) + 1.second].max
    end
  end

  def other_shift_events(range_start, range_end)
    employee = shift.employee
    return [] if employee.blank?

    candidate_event_id = shift.calendar_event&.id
    employee.schedule_events_between(range_start, range_end).to_a.select do |event|
      event.shift&.employee_id == shift.employee_id && event.id != candidate_event_id
    end
  end

  def occurrence_window_start(range_start, events)
    lead = events.filter_map { |event|
      next if event.starts_at.blank? || event.ends_at.blank? || event.ends_at <= event.starts_at

      event.ends_at - event.starts_at
    }.max
    return range_start if lead.nil?

    range_start - lead
  end

  def open_ended?(event)
    patterns = event.recurring_patterns.to_a
    return false if patterns.empty?
    return false if patterns.any? { |pattern| pattern.end_date.present? }
    return false if patterns.any? { |pattern| pattern.max_occurrences.to_i.positive? }

    true
  end

  def cycle_length(patterns)
    offset = [patterns.map { |pattern| pattern.offset.to_i }.max, 1].max
    case patterns.first.recurring_type
    when "daily" then offset.days
    when "weekly" then offset.weeks
    when "monthly" then offset.months
    when "yearly" then offset.years
    else offset.weeks
    end
  end

  def sentence(conflict)
    occurrence = conflict[:occurrence]
    clients = occurrence.clients.filter_map(&:name).uniq
    text = overlap_sentence(occurrence, clients)
    return text if conflict[:extra_count].zero?

    text + I18n.t("shifts.errors.overlap_more", count: conflict[:extra_count])
  end

  def overlap_sentence(occurrence, clients)
    if leave_occurrence?(occurrence)
      return I18n.t(
        "shifts.errors.over_approved_time_off",
        employee: shift.employee.name,
        start_time: clock(occurrence.starts_at),
        end_time: clock(occurrence.ends_at),
        date: day(occurrence.starts_at),
      )
    end

    if clients.any?
      I18n.t(
        "shifts.errors.overlap_with_clients",
        employee: shift.employee.name,
        clients: clients.to_sentence,
        start_time: clock(occurrence.starts_at),
        end_time: clock(occurrence.ends_at),
        date: day(occurrence.starts_at),
      )
    else
      I18n.t(
        "shifts.errors.overlap_without_client",
        employee: shift.employee.name,
        event_name: occurrence.name.presence || "another shift",
        start_time: clock(occurrence.starts_at),
        end_time: clock(occurrence.ends_at),
        date: day(occurrence.starts_at),
      )
    end
  end

  def leave_occurrence?(occurrence)
    TimeOff::LeaveKind.leave_slug?(occurrence.shift&.service_type&.slug)
  end

  def clock(time)
    Formatters.clock(time)
  end

  def day(time)
    Formatters.day(time)
  end
end
