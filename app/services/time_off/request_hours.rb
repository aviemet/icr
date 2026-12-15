# frozen_string_literal: true

module TimeOff
  class RequestHours
    class Error < StandardError; end

    Result = Data.define(:day_count, :hours, :hours_per_day, :starts_at, :ends_at)

    def self.call(starts_at:, ends_at:, hours_per_day:)
      new(starts_at: starts_at, ends_at: ends_at, hours_per_day: hours_per_day).call
    end

    def initialize(starts_at:, ends_at:, hours_per_day:)
      @starts_at = starts_at
      @ends_at = ends_at
      @hours_per_day = hours_per_day
    end

    def call
      starts = coerce_time(@starts_at)
      ends = coerce_time(@ends_at)
      per_day = BigDecimal(@hours_per_day.to_s)

      raise Error, "hours per day must be positive" unless per_day.positive?
      raise Error, "ends_at must be after starts_at" unless ends > starts

      day_count = (ends.to_date - starts.to_date).to_i + 1
      raise Error, "invalid date range" unless day_count.positive?

      Result.new(
        day_count: day_count,
        hours: (per_day * day_count).round(2),
        hours_per_day: per_day.round(2),
        starts_at: starts,
        ends_at: ends,
      )
    end

    private

    def coerce_time(value)
      case value
      when ActiveSupport::TimeWithZone, Time
        value.in_time_zone
      when Date
        value.in_time_zone
      else
        Time.zone.parse(value.to_s) || raise(Error, "invalid datetime")
      end
    end
  end
end
