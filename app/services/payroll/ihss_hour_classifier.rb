# frozen_string_literal: true

module Payroll
  class IhssHourClassifier
    def self.call(intervals:, ledger:)
      new(intervals: intervals, ledger: ledger).call
    end

    def initialize(intervals:, ledger:)
      @intervals = intervals
      @ledger = ledger
    end

    def call
      @intervals.flat_map { |interval| expand(interval) }
    end

    private

    def expand(interval)
      return [copy_interval(interval, ihss: false)] if interval.leave? || interval.id.blank?

      allocations = overlapping_allocations(interval)
      return [copy_interval(interval, ihss: false)] if allocations.empty?

      pieces = []
      cursor = interval.starts_at
      allocations.each do |allocation|
        from = [allocation.starts_at, interval.starts_at].max
        to = [allocation.ends_at, interval.ends_at].min
        pieces << copy_interval(interval, starts_at: cursor, ends_at: from, ihss: false) if from > cursor
        pieces << copy_interval(interval, starts_at: from, ends_at: to, ihss: true, consuming_client_id: allocation.client_id)
        cursor = to
      end
      pieces << copy_interval(interval, starts_at: cursor, ends_at: interval.ends_at, ihss: false) if cursor < interval.ends_at
      pieces
    end

    def overlapping_allocations(interval)
      @ledger.allocations_for(interval.id)
        .select { |allocation| allocation.starts_at < interval.ends_at && allocation.ends_at > interval.starts_at }
        .sort_by(&:starts_at)
    end

    def copy_interval(interval, **overrides)
      WorkInterval.new(
        **interval.to_h,
        starts_at: overrides.fetch(:starts_at, interval.starts_at),
        ends_at: overrides.fetch(:ends_at, interval.ends_at),
        ihss: overrides.fetch(:ihss, interval.ihss?),
        consuming_client_id: overrides[:consuming_client_id],
      )
    end
  end
end
