if Rails.env.development?
  if !Setting.on_call_enabled?
    eligible_job_titles = %w[facilitator director].map { |slug| Employee::JobTitle.find_by!(slug: slug) }
    rotation_start = Time.zone.today.beginning_of_week(:monday)

    Setting.on_call_label = "E-Pager"
    Setting.on_call_job_title_ids = eligible_job_titles.map(&:id)
    Setting.on_call_rotation_starts_on = rotation_start.iso8601
    Setting.on_call_duration_days = 7
    Setting.on_call_phone_mode = Setting::ON_CALL_PHONE_MODES[:shared]
    Setting.on_call_shared_phone = "555-010-0199"
    Setting.on_call_enabled = true

    member_ids = OnCall::Schedule.new.rotation_employees.map(&:id)
    OnCall::UpdateSettings.call(attributes: {}, employee_ids: member_ids)

    Rails.logger.info "[seeds] on-call rotation (#{member_ids.size} members)"
  end

  if Setting.on_call_enabled? && OnCall::LogEntry.none?
    schedule = OnCall::Schedule.new
    members = schedule.rotation_employees

    if members.any?
      OnCall::Periods::EnsureThrough.call(now: Time.current)

      current_index = [schedule.cycle_index_at(Time.current), 0].max
      first_period_start = OnCall::Period.order(:starts_at).limit(1).pick(:starts_at)
      gap_start = schedule.cycle_bounds([current_index - 1, 0].max).starts_at
      if first_period_start.present? && gap_start < first_period_start &&
          !OnCall::Period.overlapping(gap_start, first_period_start).exists?
        begin
          OnCall::Period.create!(
            source: OnCall::Period::SOURCE_ROTATION,
            starts_at: gap_start,
            ends_at: first_period_start,
            employee: members[current_index % members.size],
            phone: schedule.phone_for(members[current_index % members.size]),
          )
        rescue ActiveRecord::RecordInvalid, ActiveRecord::RecordNotUnique
          nil
        end
      end

      clients = Client.limit(3).to_a
      attendants = Employee.actively_employed
        .joins(:job_title)
        .where(job_titles: { slug: "attendant" })
        .includes(:person)
        .to_a

      samples = [
        {
          offset: 2.hours,
          caller_employee: attendants[0],
          caller_name: "Attendant on duty",
          client: clients[0],
          summary: "<p>Attendant called about a client fall in the bathroom. Client was alert and talking.</p>",
          action_taken: "<p>Walked through injury check. No EMS needed. Facilitator will follow up in the morning.</p>",
        },
        {
          offset: 8.hours,
          caller_name: "Parent on speakerphone",
          client: clients[1],
          summary: "<p>Family asked whether meds could be given early before a medical appointment.</p>",
          action_taken: "<p>Confirmed with the med schedule on file and told them to keep the regular time.</p>",
        },
        {
          offset: 1.day + 3.hours,
          caller_employee: attendants[0],
          caller_name: "Attendant on duty",
          client: clients[0],
          summary: "<p>Client refused dinner and seemed more agitated than usual.</p>",
          action_taken: "<p>Suggested redirect and quiet time. Asked attendant to call back if it escalates.</p>",
        },
        {
          offset: 2.days + 5.hours,
          caller_name: "Night nurse, Sunrise Care",
          client: nil,
          summary: "<p>Outside agency called looking for on-call coverage details for a shared client.</p>",
          action_taken: "<p>Verified identity and shared the daytime office number for coordination.</p>",
        },
        {
          offset: 3.days + 10.hours,
          caller_employee: attendants[1] || attendants[0],
          caller_name: "Backup attendant",
          client: clients[2] || clients[0],
          summary: "<p>Staffing gap tonight. Attendant called to confirm who covers if they run late.</p>",
          action_taken: "<p>Confirmed backup attendant list and told them to text when they leave.</p>",
        },
        {
          offset: 4.days + 2.hours,
          caller_name: "Neighbor",
          client: clients[0],
          summary: "<p>Neighbor reported loud noise from the residence and asked if someone should check in.</p>",
          action_taken: "<p>Called the home. Attendant was already there. No further action.</p>",
        },
      ]

      created = 0
      samples.each do |sample|
        occurred_at = sample[:offset].ago
        next if OnCall::Period.holder_at(occurred_at).blank?

        attributes = {
          occurred_at: occurred_at,
          summary: sample[:summary],
          action_taken: sample[:action_taken],
          client: sample[:client],
          caller_name: sample[:caller_name],
        }
        attributes[:caller_employee] = sample[:caller_employee] if sample[:caller_employee].present?

        OnCall::LogEntry.create!(attributes)
        created += 1
      end

      Rails.logger.info "[seeds] on-call log entries (#{created})"
    end
  end
end
