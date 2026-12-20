class Mar::EnsureDoses
  HORIZON_DAYS = 3

  def self.call(prescriptions: Prescription.all, now: Time.current)
    new(prescriptions:, now:).call
  end

  def initialize(prescriptions:, now:)
    @prescriptions = prescriptions
    @now = now
    @zone = Mar.time_zone
  end

  def call
    today = now.in_time_zone(zone).to_date
    through = today + HORIZON_DAYS

    prescriptions.includes(:dosage, :mar_schedules).find_each do |prescription|
      sync(prescription, today, through)
    end
  end

  private

  attr_reader :prescriptions, :now, :zone

  def sync(prescription, from, through)
    desired = desired_doses(prescription, from, through)
    existing = prescription.mar_doses.where(due_at: zone.local(from.year, from.month, from.day)..).to_a
    existing_keys = existing.to_set { |dose| key_for(dose.schedule_id, dose.due_at) }

    existing.each do |dose|
      next if desired.key?(key_for(dose.schedule_id, dose.due_at))
      next unless removable?(dose)

      dose.destroy!
    end

    desired.each do |key, attributes|
      next if existing_keys.include?(key)

      create_dose(prescription, attributes)
    end
  end

  def desired_doses(prescription, from, through)
    return {} if prescription.prn? || prescription.discontinued?

    (from..through).each_with_object({}) do |date, doses|
      next unless prescription.active_on?(date)

      schedule = prescription.schedule_on(date)
      next if schedule.nil?

      schedule.due_times_on(date, zone).each do |due_at|
        window_ends_at = due_at + schedule.window_after_minutes.minutes
        next if window_ends_at < now

        doses[key_for(schedule.id, due_at)] = {
          schedule:,
          due_at:,
          window_starts_at: due_at - schedule.window_before_minutes.minutes,
          window_ends_at:,
        }
      end
    end
  end

  def removable?(dose)
    dose.pending? && dose.due_at > now && dose.administrations.none?
  end

  def create_dose(prescription, attributes)
    prescription.mar_doses.create!(client_id: prescription.client_id, **attributes)
  rescue ActiveRecord::RecordNotUnique
    nil
  end

  def key_for(schedule_id, due_at)
    [schedule_id, due_at.utc.to_i]
  end
end
