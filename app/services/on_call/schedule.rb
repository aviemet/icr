class OnCall::Schedule
  Cycle = Struct.new(:index, :starts_at, :ends_at, keyword_init: true)

  def initialize(job_title_ids: nil)
    @job_title_ids_override = job_title_ids
  end

  def enabled?
    return @enabled if defined?(@enabled)

    @enabled = Setting.on_call_enabled? &&
      job_title_ids.any? &&
      anchor_date.present? &&
      Setting.on_call_duration_days.to_i.positive?
  end

  def job_title_ids
    Array(@job_title_ids_override || Setting.on_call_job_title_ids).map(&:to_s).compact_blank
  end

  def time_zone
    ActiveSupport::TimeZone[Setting.default_timezone] || Time.zone
  end

  def anchor_date
    return @anchor_date if defined?(@anchor_date)

    raw_value = Setting.on_call_rotation_starts_on
    @anchor_date = raw_value.present? ? Date.iso8601(raw_value) : nil
  end

  def duration_days
    Setting.on_call_duration_days.to_i
  end

  def cycle_index_at(time)
    local = time.in_time_zone(time_zone)
    index = (local.to_date - anchor_date).to_i.div(duration_days)
    index -= 1 if local < handoff_at(anchor_date + (index * duration_days))
    index
  end

  def cycle_bounds(index)
    start_date = anchor_date + (index * duration_days)
    end_date = anchor_date + ((index + 1) * duration_days)
    Cycle.new(index: index, starts_at: handoff_at(start_date), ends_at: handoff_at(end_date))
  end

  def holder_for(index)
    members = rotation_employees
    return nil if members.empty?

    members[index % members.size]
  end

  def rotation_employees
    return [] unless enabled?

    @rotation_employees ||= begin
      eligible = eligible_employees.to_a
      OnCall::RotationMember.ordered.includes(employee: :person).filter_map do |member|
        member.employee if eligible.include?(member.employee)
      end
    end
  end

  def phone_for(employee)
    return Setting.on_call_shared_phone.presence if Setting.on_call_phone_mode == Setting::ON_CALL_PHONE_MODES[:shared]

    primary_phone = employee.person&.contact&.resolved_primary_phone
    return nil if primary_phone.blank?

    primary_phone.extension.present? ? "#{primary_phone.number} x#{primary_phone.extension}" : primary_phone.number
  end

  def eligible_employees
    Employee.actively_employed
      .joins(:active_employees_job_title)
      .where(employees_job_titles: { job_title_id: job_title_ids })
      .includes(person: :contact)
  end

  def handoff_at(date)
    hour, minute = handoff_hour_minute
    time_zone.local(date.year, date.month, date.day, hour, minute)
  end

  private

  def handoff_hour_minute
    raw = Setting.on_call_handoff_time.presence || Setting::DEFAULT_SETTINGS[:on_call_handoff_time]
    hour_string, minute_string = raw.to_s.split(":")
    [hour_string.to_i, minute_string.to_i]
  end
end
