module Evv
  # Reads the time a device claims for a punch. The server receipt time stays the
  # upper bound, with a small allowance for a device clock that runs fast.
  class PunchTime
    CLOCK_SKEW = 2.minutes

    Result = Data.define(:time, :error)

    def self.call(timestamp, recorded_at:)
      return Result.new(time: recorded_at, error: nil) if timestamp.blank?

      time = parse(timestamp)
      return Result.new(time: nil, error: :invalid_time) if time.nil?
      return Result.new(time: nil, error: :future_time) if time > recorded_at + CLOCK_SKEW

      Result.new(time: [time, recorded_at].min, error: nil)
    end

    def self.parse(timestamp)
      return timestamp.in_time_zone if timestamp.acts_like?(:time)

      Time.zone.parse(timestamp.to_s)
    rescue ArgumentError
      nil
    end
    private_class_method :parse
  end
end
