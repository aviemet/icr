class Mar::SupplyForecast
  def self.days_remaining(prescription)
    usage = daily_usage(prescription)
    return if usage.nil? || usage.zero?

    prescription.on_hand.to_d / usage
  end

  def self.daily_usage(prescription)
    return if prescription.prn?

    schedule = prescription.current_schedule
    return if schedule.nil?

    days_per_week = schedule.days_of_week.presence&.size || 7
    schedule.times_of_day.size * (days_per_week / 7.0).to_d * prescription.units_per_dose.to_d
  end
end
