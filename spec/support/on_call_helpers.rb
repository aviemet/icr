module OnCallSpecHelpers
  def enable_on_call!(job_title: nil, job_titles: [job_title].compact, starts_on: "2026-11-30", duration: 7, handoff_time: "00:00", phone_mode: "shared", shared_phone: "555-010-0199", auto_add: false)
    Setting.on_call_label = "E-Pager"
    Setting.on_call_job_title_ids = job_titles.map(&:id)
    Setting.on_call_rotation_starts_on = starts_on
    Setting.on_call_duration_days = duration
    Setting.on_call_handoff_time = handoff_time
    Setting.on_call_phone_mode = phone_mode
    Setting.on_call_shared_phone = shared_phone
    Setting.on_call_auto_add_members = auto_add
    Setting.on_call_enabled = true
  end

  def create_on_call_employee(last_name:, job_title:, first_name: "Pat")
    person = create(:person, first_name: first_name, last_name: last_name)
    employee = create(:employee, :employed, person: person)
    create(:employees_job_title, employee: employee, job_title: job_title, starts_at: 1.year.ago, ends_at: nil)
    employee.reload
  end

  def set_rotation_members!(employees)
    OnCall::RotationMember.delete_all
    employees.each.with_index do |employee, position|
      OnCall::RotationMember.create!(employee: employee, position: position)
    end
  end

  def pacific_time(year, month, day, hour = 0, minute = 0)
    ActiveSupport::TimeZone["America/Los_Angeles"].local(year, month, day, hour, minute)
  end
end

RSpec.shared_context "with on-call roster" do
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }
end

RSpec.configure do |config|
  config.include OnCallSpecHelpers
end
