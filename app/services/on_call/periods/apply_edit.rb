class OnCall::Periods::ApplyEdit
  def self.call(effective_at:)
    new(effective_at: effective_at).call
  end

  def initialize(effective_at:)
    @effective_at = effective_at
  end

  def call
    schedule = OnCall::Schedule.new

    ActiveRecord::Base.transaction do
      OnCall::Period.rotation_source.starting_at_or_after(@effective_at).destroy_all
      OnCall::Period.rotation_source.covering(@effective_at).each do |row|
        row.update!(ends_at: @effective_at)
      end

      regenerate(schedule)
    end
  end

  private

  def regenerate(schedule)
    return unless schedule.enabled?
    return if schedule.rotation_employees.empty?

    current_index = schedule.cycle_index_at(@effective_at)
    indexes = ([current_index] + ([current_index, 0].max..(current_index + OnCall::Periods::EnsureThrough::HORIZON_CYCLES)).to_a).uniq

    indexes.each do |index|
      bounds = schedule.cycle_bounds(index)
      window_start = [bounds.starts_at, @effective_at].max
      employee = schedule.holder_for(index)

      OnCall::Periods::FreeIntervals.call(starts_at: window_start, ends_at: bounds.ends_at).each do |interval|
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
