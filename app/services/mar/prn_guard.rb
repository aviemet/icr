class Mar::PrnGuard
  def initialize(prescription, zone: Mar.time_zone)
    @prescription = prescription
    @zone = zone
  end

  def last_given_at
    @last_given_at ||= given.maximum(:occurred_at)
  end

  def next_allowed_at
    interval = prescription.prn_min_interval_minutes
    return if interval.blank? || last_given_at.nil?

    last_given_at + interval.minutes
  end

  def interval_ok?(at)
    next_allowed_at.nil? || at >= next_allowed_at
  end

  def given_on(date)
    day_start = zone.local(date.year, date.month, date.day)
    given.where(occurred_at: day_start...(day_start + 1.day)).count
  end

  def daily_max_ok?(at)
    max = prescription.prn_max_doses_per_day
    return true if max.blank?

    given_on(at.in_time_zone(zone).to_date) < max
  end

  private

  attr_reader :prescription, :zone

  def given
    prescription.mar_administrations.effective.prn.outcome_given
  end
end
