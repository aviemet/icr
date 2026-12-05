# frozen_string_literal: true

module Payroll
  class IhssLedger
    Allocation = Data.define(:starts_at, :ends_at, :client_id) do
      def hours
        (ends_at - starts_at) / 1.hour.to_f
      end

      def hours_within(range_start, range_end)
        from = [starts_at, range_start].max
        to = [ends_at, range_end].min
        to > from ? (to - from) / 1.hour.to_f : 0.0
      end
    end

    Result = Data.define(:allocations, :requested_by_interval, :month_usage) do
      def allocations_for(interval_id)
        allocations.fetch(interval_id.to_s, [])
      end

      def applied_hours(interval_id)
        allocations_for(interval_id).sum(&:hours).round(2)
      end

      def client_hours_within(range_start, range_end)
        allocations.values.flatten.each_with_object(Hash.new(0.0)) do |allocation, hash|
          hours = allocation.hours_within(range_start, range_end)
          hash[allocation.client_id] += hours if hours.positive?
        end
      end

      def month_usage_for(client_ids, months)
        Array(client_ids).map(&:to_s).index_with do |client_id|
          months.index_with do |month|
            month_usage.dig(client_id, month) || IhssLedger.empty_usage(nil)
          end
        end
      end

      def applied_by_occurrence(range_start, range_end)
        allocations.each_with_object({}) do |(interval_id, pieces), hash|
          hours = pieces.sum { |allocation| allocation.hours_within(range_start, range_end) }
          hash[interval_id] = hours.round(2) if hours.positive?
        end
      end
    end

    def self.call(client_ids:, range_start:, range_end:, collector: WorkIntervalCollectors::ScheduledShifts.new, assignment_mode: Setting.ihss_assignment_mode)
      new(
        client_ids: client_ids,
        range_start: range_start,
        range_end: range_end,
        collector: collector,
        assignment_mode: assignment_mode,
      ).call
    end

    def self.month_key(time)
      time.strftime("%Y-%m")
    end

    def self.months_between(range_start, range_end)
      months = []
      cursor = range_start.to_date.beginning_of_month
      last = (range_end.to_date - 1.day).beginning_of_month
      while cursor <= last
        months << cursor.strftime("%Y-%m")
        cursor = cursor.next_month
      end
      months
    end

    def self.empty_usage(authorized)
      { authorized: authorized&.to_f&.round(2), used: 0.0, remaining: authorized.to_f.round(2), unmet: 0.0 }
    end

    def initialize(client_ids:, range_start:, range_end:, collector:, assignment_mode:)
      @client_ids = Array(client_ids).map(&:to_s).uniq
      @collect_start = range_start.in_time_zone.beginning_of_month
      @collect_end = [(range_end.in_time_zone - 1.second).beginning_of_month.next_month, @collect_start.next_month].max
      @collector = collector
      @assignment_mode = assignment_mode.to_s
      @allocations = Hash.new { |hash, key| hash[key] = [] }
      @requested = {}
      @used = Hash.new { |hash, key| hash[key] = Hash.new(0.0) }
      @unmet = Hash.new { |hash, key| hash[key] = Hash.new(0.0) }
    end

    def call
      return empty_result if @client_ids.empty?

      intervals, client_ids = collect
      @authorized = Client.where(id: client_ids.to_a).pluck(:id, :ihss_authorized_hours)
        .to_h { |id, hours| [id.to_s, hours&.to_f] }
      prepare_period_mode if period_mode?

      ordered(intervals).each { |interval| allocate(interval) }

      Result.new(
        allocations: @allocations.to_h,
        requested_by_interval: @requested,
        month_usage: build_month_usage(client_ids),
      )
    end

    private

    def empty_result
      Result.new(allocations: {}, requested_by_interval: {}, month_usage: {})
    end

    def period_mode?
      @assignment_mode == Setting::IHSS_ASSIGNMENT_MODES[:period]
    end

    def collect
      client_ids = @client_ids.to_set
      loop do
        intervals = @collector.intervals_for_clients(
          client_ids: client_ids.to_a,
          range_start: @collect_start,
          range_end: @collect_end,
        )
        found = intervals.flat_map(&:client_ids).to_set
        return [intervals, client_ids] if found.subset?(client_ids)

        client_ids |= found
      end
    end

    def ordered(intervals)
      intervals
        .reject { |interval| interval.id.blank? || interval.starts_at.blank? || interval.ends_at.blank? }
        .uniq { |interval| interval.id.to_s }
        .sort_by { |interval| [interval.starts_at, interval.id.to_s] }
    end

    def allocate(interval)
      return if interval.leave?

      eligible = interval.client_ids.select { |client_id| @authorized[client_id].to_f.positive? }
      if period_mode?
        allocate_period_mode(interval, eligible)
      else
        allocate_shift_mode(interval, eligible)
      end
    end

    def allocate_shift_mode(interval, eligible)
      return unless interval.ihss?

      duration = interval.duration_hours
      requested = interval.ihss_hours.present? ? [interval.ihss_hours.to_f, duration].min : duration
      @requested[interval.id.to_s] = requested.round(2)
      return if eligible.empty? || requested <= 0

      cursor = interval.starts_at
      eligible.each_with_index do |client_id, index|
        share_end = advance(interval.starts_at, requested * (index + 1) / eligible.size)
        slices(cursor, share_end, month_boundaries(cursor, share_end)).each do |from, to|
          take(interval, client_id, from, to)
        end
        cursor = share_end
      end
    end

    def take(interval, client_id, from, to)
      month = IhssLedger.month_key(from)
      wanted = (to - from) / 1.hour.to_f
      hours = [wanted, remaining(client_id, month)].min
      @unmet[client_id][month] += wanted - [hours, 0.0].max
      return if hours <= 0

      record(interval, client_id, month, from, [advance(from, hours), to].min)
    end

    def allocate_period_mode(interval, eligible)
      return if eligible.empty?

      boundaries = month_boundaries(interval.starts_at, interval.ends_at) +
        period_boundaries(interval.starts_at, interval.ends_at)
      slices(interval.starts_at, interval.ends_at, boundaries).each do |from, to|
        period = period_for(from)
        next if period.nil?

        cursor = from
        eligible.each do |client_id|
          break if cursor >= to

          key = [period.id.to_s, interval.employee_id.to_s, client_id]
          month = IhssLedger.month_key(cursor)
          hours = [@assignment_remaining[key], remaining(client_id, month), (to - cursor) / 1.hour.to_f].min
          next if hours <= 0

          ends_at = [advance(cursor, hours), to].min
          @assignment_remaining[key] -= (ends_at - cursor) / 1.hour.to_f
          record(interval, client_id, month, cursor, ends_at)
          cursor = ends_at
        end
      end
    end

    def record(interval, client_id, month, from, to)
      return if to <= from

      @used[client_id][month] += (to - from) / 1.hour.to_f
      @allocations[interval.id.to_s] << Allocation.new(starts_at: from, ends_at: to, client_id: client_id)
    end

    def advance(time, hours)
      time + (hours * 3600).round.seconds
    end

    def remaining(client_id, month)
      @authorized[client_id].to_f - @used[client_id][month]
    end

    def slices(range_start, range_end, boundaries)
      points = boundaries.select { |point| point > range_start && point < range_end }.uniq.sort
      ([range_start] + points).zip(points + [range_end])
    end

    def month_boundaries(range_start, range_end)
      boundaries = []
      cursor = range_start.beginning_of_month.next_month
      while cursor < range_end
        boundaries << cursor
        cursor = cursor.next_month
      end
      boundaries
    end

    def period_boundaries(range_start, range_end)
      @periods.flat_map { |period| [period_start(period), period_end(period)] }
        .select { |point| point > range_start && point < range_end }
    end

    def prepare_period_mode
      @periods = PayPeriod
        .where("starts_at < ? AND ends_at >= ?", @collect_end, @collect_start)
        .order(:starts_at)
        .to_a
      @assignment_remaining = Payroll::IhssPeriodAssignment
        .where(pay_period_id: @periods.map(&:id))
        .each_with_object(Hash.new(0.0)) do |assignment, hash|
          hash[[assignment.pay_period_id.to_s, assignment.employee_id.to_s, assignment.client_id.to_s]] = assignment.hours.to_f
        end
    end

    def period_for(time)
      @periods.find { |period| time >= period_start(period) && time < period_end(period) }
    end

    def period_start(period)
      period.starts_at.to_date.in_time_zone.beginning_of_day
    end

    def period_end(period)
      (period.ends_at.to_date + 1.day).in_time_zone.beginning_of_day
    end

    def build_month_usage(client_ids)
      months = IhssLedger.months_between(@collect_start, @collect_end)
      client_ids.to_a.index_with do |client_id|
        authorized = @authorized[client_id]
        months.index_with do |month|
          used = @used[client_id][month]
          {
            authorized: authorized&.round(2),
            used: used.round(2),
            remaining: [authorized.to_f - used, 0.0].max.round(2),
            unmet: @unmet[client_id][month].round(2),
          }
        end
      end
    end
  end
end
