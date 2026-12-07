# frozen_string_literal: true

class Shifts::ConsecutiveGap
  Warning = Struct.new(
    :kind,
    :gap_minutes,
    :neighbor_starts_at,
    :neighbor_ends_at,
    :neighbor_client_names,
    :position,
    keyword_init: true,
  )

  def self.call(employee_id:, starts_at:, ends_at:, client_ids: [], exclude_event_id: nil)
    new(
      employee_id: employee_id,
      starts_at: starts_at,
      ends_at: ends_at,
      client_ids: client_ids,
      exclude_event_id: exclude_event_id,
    ).call
  end

  def initialize(employee_id:, starts_at:, ends_at:, client_ids: [], exclude_event_id: nil)
    @employee_id = employee_id
    @starts_at = starts_at
    @ends_at = ends_at
    @client_ids = Array(client_ids).map(&:to_s)
    @exclude_event_id = exclude_event_id
  end

  def call
    return [] unless Setting.schedule_gap_alerts_enabled
    return [] if employee_id.blank? || starts_at.blank? || ends_at.blank?

    employee = Employee.find_by(id: employee_id)
    return [] if employee.blank?

    threshold = Setting.schedule_gap_alert_minutes.to_i
    neighbors = neighboring_events(employee)
    warnings = []

    previous = neighbors.select { |event| event.ends_at <= starts_at }.max_by(&:ends_at)
    warnings << warning_for(previous, position: "previous", gap_minutes: gap_minutes(previous.ends_at, starts_at), threshold: threshold) if previous && !same_location?(previous)

    following = neighbors.select { |event| event.starts_at >= ends_at }.min_by(&:starts_at)
    warnings << warning_for(following, position: "next", gap_minutes: gap_minutes(ends_at, following.starts_at), threshold: threshold) if following && !same_location?(following)

    warnings.compact
  end

  private

  attr_reader :employee_id, :starts_at, :ends_at, :client_ids, :exclude_event_id

  def same_location?(neighbor)
    neighbor_client_ids = neighbor.clients.map { |client| client.id.to_s }
    return client_ids.empty? && neighbor_client_ids.empty? if client_ids.empty? || neighbor_client_ids.empty?

    client_ids.intersect?(neighbor_client_ids)
  end

  def neighboring_events(employee)
    lookback = Setting.schedule_gap_alert_minutes.to_i.minutes + 1.day
    range_start = starts_at - lookback
    range_end = ends_at + lookback

    employee.schedule_events_between(range_start, range_end).to_a.select { |event|
      event.shift&.employee_id.to_s == employee_id.to_s &&
        event.id.to_s != exclude_event_id.to_s &&
        event.starts_at.present? &&
        event.ends_at.present?
    }.sort_by(&:starts_at)
  end

  def gap_minutes(from_time, to_time)
    ((to_time - from_time) / 60.0).round
  end

  def warning_for(neighbor, position:, gap_minutes:, threshold:)
    return if gap_minutes.negative?
    return if gap_minutes >= threshold

    Warning.new(
      kind: "gap",
      gap_minutes: gap_minutes,
      neighbor_starts_at: neighbor.starts_at,
      neighbor_ends_at: neighbor.ends_at,
      neighbor_client_names: neighbor.clients.filter_map(&:name).uniq,
      position: position,
    )
  end
end
