class OnCall::CurrentAssignment
  Assignment = Struct.new(
    :label,
    :employee,
    :starts_at,
    :ends_at,
    :phone,
    :overridden,
    :rotation_employee,
    keyword_init: true,
  )

  def self.call(time: Time.current)
    schedule = OnCall::Schedule.new
    return nil unless schedule.enabled?

    OnCall::Periods::EnsureThrough.call(now: time)

    holder = OnCall::Period.holder_at(time)
    return nil if holder.nil?

    rotation_employee = schedule.holder_for(schedule.cycle_index_at(time))

    Assignment.new(
      label: Setting.on_call_label,
      employee: holder.employee,
      starts_at: holder.starts_at,
      ends_at: holder.ends_at,
      phone: schedule.phone_for(holder.employee),
      overridden: holder.override_source?,
      rotation_employee: rotation_employee,
    )
  end
end
