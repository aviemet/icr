class Mar::UpdateSchedule
  Result = Struct.new(:schedule, :errors, keyword_init: true) do
    def success?
      errors.blank?
    end
  end

  def self.call(...)
    new(...).call
  end

  def initialize(prescription:, attributes:, effective_on: Mar.time_zone.today)
    @prescription = prescription
    @attributes = attributes.to_h.symbolize_keys.slice(
      :times_of_day, :days_of_week, :window_before_minutes, :window_after_minutes,
    )
    @effective_on = effective_on
  end

  def call
    schedule = nil

    ActiveRecord::Base.transaction do
      prescription.lock!
      current = prescription.mar_schedules.reload.select { |row| row.ends_on.nil? || row.ends_on >= effective_on }.max_by(&:starts_on)
      schedule = if current.nil?
                   prescription.mar_schedules.build(starts_on: start_date)
                 elsif current.starts_on >= effective_on || current.doses.where.not(status: :pending).none?
                   current
                 else
                   current.update!(ends_on: effective_on - 1)
                   prescription.mar_schedules.build(starts_on: effective_on)
                 end

      schedule.assign_attributes(defaults) if schedule.new_record?
      schedule.assign_attributes(attributes.compact)
      schedule.save!
    end

    Mar::EnsureDoses.call(prescriptions: Prescription.where(id: prescription.id))
    Result.new(schedule:, errors: [])
  rescue ActiveRecord::RecordInvalid => e
    Result.new(schedule:, errors: e.record.errors.full_messages)
  end

  private

  attr_reader :prescription, :attributes, :effective_on

  def start_date
    [effective_on, prescription.starts_at].compact.max
  end

  def defaults
    {
      window_before_minutes: Setting.mar_window_before_minutes.to_i,
      window_after_minutes: Setting.mar_window_after_minutes.to_i,
    }
  end
end
