class OnCall::Periods::EnsureThrough
  HORIZON_CYCLES = 8

  def self.call(now: Time.current)
    new(now).call
  end

  def initialize(now)
    @now = now
  end

  def call
    schedule = OnCall::Schedule.new
    return unless schedule.enabled?

    members = schedule.rotation_employees
    return if members.empty?

    current_index = schedule.cycle_index_at(@now)
    first_index = [current_index, 0].max
    last_index = current_index + HORIZON_CYCLES
    return if last_index < first_index

    range_start = schedule.cycle_bounds(first_index).starts_at
    range_end = schedule.cycle_bounds(last_index).ends_at
    existing_rows = OnCall::Period.overlapping(range_start, range_end).to_a

    (first_index..last_index).each do |index|
      bounds = schedule.cycle_bounds(index)
      next if existing_rows.any? { |row| row.starts_at < bounds.ends_at && row.ends_at > bounds.starts_at }

      create_rotation_row(schedule, members[index % members.size], bounds)
    end
  end

  private

  def create_rotation_row(schedule, employee, bounds)
    OnCall::Period.create!(
      source: OnCall::Period::SOURCE_ROTATION,
      starts_at: bounds.starts_at,
      ends_at: bounds.ends_at,
      employee: employee,
      phone: schedule.phone_for(employee),
    )
  rescue ActiveRecord::RecordNotUnique
    nil
  end
end
