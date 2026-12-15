# frozen_string_literal: true

class Clients::CoverageGaps
  MAX_CONSECUTIVE_OPEN_DAYS = 1

  Gap = Struct.new(:client, :starts_at, :ends_at, keyword_init: true) do
    def duration_hours
      (ends_at - starts_at) / 1.hour.to_f
    end
  end

  Coverage = Struct.new(:client_id, :requires_24_hour_coverage, :coverage_scheduled_through, keyword_init: true)

  def self.coverage_for(clients)
    clients = Array(clients)
    scheduled_through_by_id = scheduled_through_by_client(clients)

    clients.map do |client|
      Coverage.new(
        client_id: client.id,
        requires_24_hour_coverage: client.requires_24_hour_coverage?,
        coverage_scheduled_through: scheduled_through_by_id[client.id]&.iso8601,
      )
    end
  end

  def self.call(clients:, range_start:, range_end: nil, now: Time.current, zone: Time.zone)
    clients = Array(clients)
    scheduled_through_by_id = scheduled_through_by_client(clients)
    windows = clients.filter_map do |client|
      next unless client.requires_24_hour_coverage?

      scheduled_through = scheduled_through_by_id[client.id]
      window_start, window_end = window(
        range_start: range_start,
        range_end: range_end,
        now: now,
        zone: zone,
        scheduled_through: scheduled_through,
      )
      next if window_start.nil?

      {
        client: client,
        window_start: window_start,
        window_end: window_end,
        scheduled_through: scheduled_through,
      }
    end
    return [] if windows.empty?

    load_start = windows.pluck(:window_start).min
    load_end = windows.pluck(:window_end).max
    client_ids = windows.map { |entry| entry[:client].id }
    occurrences = Calendar::Event.schedule_occurrences_in(
      schedule_events_for(client_ids, load_start, load_end),
      range_start: load_start,
      range_end: load_end,
    )
    rows_by_client_id = rows_grouped_by_client_id(occurrences, client_ids)

    windows.flat_map do |entry|
      client = entry[:client]
      derive(
        rows: rows_by_client_id.fetch(client.id, []),
        range_start: range_start,
        range_end: range_end,
        now: now,
        zone: zone,
        requires_24_hour_coverage: true,
        scheduled_through: entry[:scheduled_through],
      ).map { |starts_at, ends_at| Gap.new(client: client, starts_at: starts_at, ends_at: ends_at) }
    end
  end

  def self.upcoming(clients:, range_end: nil, now: Time.current, zone: Time.zone)
    call(
      clients: clients,
      range_start: now.in_time_zone(zone).beginning_of_day,
      range_end: range_end,
      now: now,
      zone: zone,
    )
      .select { |gap| gap.ends_at > now }
      .sort_by(&:starts_at)
  end

  def self.for_client(client, range_start:, range_end: nil, now: Time.current, zone: Time.zone)
    return [] unless client.requires_24_hour_coverage?

    scheduled_through = scheduled_through(client)
    window_start, window_end = window(
      range_start: range_start,
      range_end: range_end,
      now: now,
      zone: zone,
      scheduled_through: scheduled_through,
    )
    return [] if window_start.nil?

    rows = Calendar::Event.schedule_occurrences_in(
      client.schedule_events_between(window_start, window_end),
      range_start: window_start,
      range_end: window_end,
    )

    derive(
      rows: rows,
      range_start: range_start,
      range_end: range_end,
      now: now,
      zone: zone,
      requires_24_hour_coverage: true,
      scheduled_through: scheduled_through,
    ).map { |starts_at, ends_at| Gap.new(client: client, starts_at: starts_at, ends_at: ends_at) }
  end

  def self.scheduled_through(client)
    scheduled_through_by_client([client])[client.id]
  end

  def self.scheduled_through_by_client(clients)
    client_ids = Array(clients).map(&:id)
    return {} if client_ids.empty?

    shift_ends = coverage_masters(client_ids)
      .joins(shift: :service_type)
      .where(service_types: { counts_toward_coverage: true })
      .group("event_participants.participant_id")
      .maximum("calendar_events.ends_at")
    category_ends = coverage_masters(client_ids)
      .where.missing(:shift)
      .joins(:category)
      .where(categories: { counts_toward_coverage: true })
      .group("event_participants.participant_id")
      .maximum("calendar_events.ends_at")

    client_ids.index_with do |client_id|
      [shift_ends[client_id], category_ends[client_id]].compact.max
    end
  end

  def self.coverage_row?(row)
    return false if row.all_day
    return row.shift.service_type&.counts_toward_coverage == true if row.shift

    row.category&.counts_toward_coverage == true
  end

  def self.derive(rows:, range_start:, range_end:, now:, zone:, requires_24_hour_coverage:, scheduled_through:)
    return [] unless requires_24_hour_coverage

    window_start, window_end = window(
      range_start: range_start,
      range_end: range_end,
      now: now,
      zone: zone,
      scheduled_through: scheduled_through,
    )
    return [] if window_start.nil?

    covered = merged_intervals(rows, window_start, window_end)
    gaps = complement(covered, window_start, window_end)
    segments = gaps.flat_map { |starts_at, ends_at| day_segments(starts_at, ends_at, zone) }
    drop_long_open_runs(segments).map { |segment| [segment[:starts_at], segment[:ends_at]] }
  end

  def self.window(range_start:, range_end:, now:, zone:, scheduled_through:)
    return [nil, nil] if scheduled_through.nil?

    window_start = [range_start, now.in_time_zone(zone).beginning_of_day].max
    window_end = [range_end, scheduled_through].compact.min
    return [nil, nil] if window_end <= window_start

    [window_start, window_end]
  end

  def self.merged_intervals(rows, window_start, window_end)
    intervals = rows.select { |row| coverage_row?(row) }.filter_map do |row|
      starts_at = [row.starts_at, window_start].max
      ends_at = [row.ends_at, window_end].min
      [starts_at, ends_at] if ends_at > starts_at
    end

    intervals.sort_by(&:first).each_with_object([]) do |(starts_at, ends_at), merged|
      if merged.any? && starts_at <= merged.last[1]
        merged.last[1] = [merged.last[1], ends_at].max
      else
        merged << [starts_at, ends_at]
      end
    end
  end

  def self.complement(intervals, window_start, window_end)
    cursor = window_start
    gaps = []
    intervals.each do |starts_at, ends_at|
      gaps << [cursor, starts_at] if starts_at > cursor
      cursor = [cursor, ends_at].max
    end
    gaps << [cursor, window_end] if window_end > cursor
    gaps
  end

  def self.day_segments(starts_at, ends_at, zone)
    segments = []
    cursor = starts_at
    while cursor < ends_at
      day_start = cursor.in_time_zone(zone).beginning_of_day
      next_day_start = (day_start.to_date + 1).in_time_zone(zone)
      segment_end = [next_day_start, ends_at].min
      segments << {
        starts_at: cursor,
        ends_at: segment_end,
        full_day: cursor == day_start && segment_end == next_day_start,
      }
      cursor = segment_end
    end
    segments
  end

  def self.drop_long_open_runs(segments)
    runs = segments.slice_when { |previous, current|
      !(previous[:full_day] && current[:full_day] && previous[:ends_at] == current[:starts_at])
    }

    runs.flat_map do |run|
      next run unless run.first[:full_day]
      next [] if run.size > MAX_CONSECUTIVE_OPEN_DAYS

      run
    end
  end

  def self.coverage_masters(client_ids)
    Calendar::Event
      .schedule_masters
      .joins(:event_participants)
      .where(all_day: false)
      .where.missing(:recurring_patterns)
      .where(event_participants: { participant_type: "Client", participant_id: client_ids })
  end

  def self.schedule_events_for(client_ids, start_time, end_time)
    return Calendar::Event.none if client_ids.empty?

    participant_event_ids = EventParticipant.where(
      participant_type: "Client",
      participant_id: client_ids,
    ).select(:calendar_event_id)
    ids = Calendar::Event.where(id: participant_event_ids)
      .for_schedule_range(start_time, end_time)
      .reselect("calendar_events.id")

    Calendar::Event.where(id: ids).with_coverage_association_preloads
  end

  def self.rows_grouped_by_client_id(occurrences, client_ids)
    requested_ids = client_ids.index_with { true }
    occurrences.each_with_object(Hash.new { |hash, key| hash[key] = [] }) do |row, grouped|
      row.clients.each do |client|
        grouped[client.id] << row if requested_ids[client.id]
      end
    end
  end

  private_class_method :scheduled_through_by_client, :coverage_masters, :schedule_events_for,
    :rows_grouped_by_client_id
end
