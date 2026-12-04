if Rails.env.development? && !Setting.on_call_enabled?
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
