class OnCall::Shifts::Destroy
  def self.call(period:)
    new(period: period).call
  end

  def initialize(period:)
    @period = period
  end

  def call
    unless @period.override_source?
      return OnCall::Shifts::Result.failure(base: "Rotation shifts change by editing their times or assigning someone else")
    end

    calls = @period.log_entries.count
    if calls.positive?
      return OnCall::Shifts::Result.failure(base: "#{calls} #{'call'.pluralize(calls)} logged on this shift. Change its times instead")
    end

    window_start = @period.starts_at
    window_end = @period.ends_at
    schedule = OnCall::Schedule.new

    ActiveRecord::Base.transaction do
      @period.override.destroy!
      refill_rotation(schedule, window_start, window_end)
    end

    OnCall::Shifts::Result.success(nil)
  end

  private

  def refill_rotation(schedule, window_start, window_end)
    return unless schedule.enabled?
    return if schedule.rotation_employees.empty?

    first_index = schedule.cycle_index_at(window_start)
    last_index = schedule.cycle_index_at(window_end - 1.second)

    (first_index..last_index).each do |index|
      bounds = schedule.cycle_bounds(index)
      segment_start = [bounds.starts_at, window_start].max
      segment_end = [bounds.ends_at, window_end].min
      next if segment_start >= segment_end

      employee = schedule.holder_for(index)
      next if employee.nil?

      OnCall::Periods::FreeIntervals.call(starts_at: segment_start, ends_at: segment_end).each do |interval|
        OnCall::Period.create!(
          source: OnCall::Period::SOURCE_ROTATION,
          starts_at: interval.starts_at,
          ends_at: interval.ends_at,
          employee: employee,
          phone: schedule.phone_for(employee),
        )
      end
    end
  end
end
