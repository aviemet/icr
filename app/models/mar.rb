module Mar
  def self.table_name_prefix
    "mar_"
  end

  def self.time_zone
    ActiveSupport::TimeZone[Setting.default_timezone.to_s] || Time.zone
  end

  def self.clock(time)
    time&.in_time_zone(time_zone)&.strftime("%-I:%M %p")
  end

  def self.wall_clock(clock)
    hour, minute = clock.to_s.split(":").map(&:to_i)
    Time.utc(2000, 1, 1, hour, minute).strftime("%-I:%M %p")
  end

  def self.day_and_clock(time)
    time&.in_time_zone(time_zone)&.strftime("%b %-d, %-I:%M %p")
  end
end
