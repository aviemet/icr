require "rails_helper"

RSpec.describe OnCall::AutoAddTrigger do
  let(:job_title) { create(:job_title) }
  let(:employee) { create(:employee, :employed) }

  before do
    ActiveJob::Base.queue_adapter = :test
    enable_on_call!(job_title: job_title, auto_add: true)
  end

  it "enqueues auto-add when a job title is assigned" do
    applicant = create(:employee)

    expect {
      create(:employees_job_title, employee: applicant, job_title: job_title, starts_at: 1.day.ago, ends_at: nil)
    }.to have_enqueued_job(OnCall::AutoAddMembersJob)
  end

  it "enqueues auto-add when a credential is added" do
    employee

    expect { create(:employee_credential, employee: employee, credential_type: :drivers_license) }
      .to have_enqueued_job(OnCall::AutoAddMembersJob)
  end

  it "enqueues auto-add when an item is added to a selected requirement" do
    requirement = create(:requirement, name: "CPR")
    Setting.on_call_requirement_ids = [requirement.id]

    expect { create(:requirement_item, :credential, requirement: requirement, credential_type: :drivers_license) }
      .to have_enqueued_job(OnCall::AutoAddMembersJob)
  end

  it "enqueues auto-add when a selected requirement changes" do
    requirement = create(:requirement, name: "CPR")
    Setting.on_call_requirement_ids = [requirement.id]

    expect { requirement.update!(name: "CPR Certified") }
      .to have_enqueued_job(OnCall::AutoAddMembersJob)
  end

  it "enqueues nothing for requirements that are not selected" do
    requirement = create(:requirement, name: "CPR")

    expect { create(:requirement_item, :credential, requirement: requirement, credential_type: :drivers_license) }
      .not_to have_enqueued_job(OnCall::AutoAddMembersJob)
    expect { requirement.update!(name: "CPR Certified") }
      .not_to have_enqueued_job(OnCall::AutoAddMembersJob)
  end

  it "enqueues nothing while auto-add is off" do
    employee
    Setting.on_call_auto_add_members = false

    expect { create(:employee_credential, employee: employee, credential_type: :drivers_license) }
      .not_to have_enqueued_job(OnCall::AutoAddMembersJob)
  end

  it "enqueues nothing for employee edits that leave status alone" do
    employee

    expect { employee.update!(number: "E-#{SecureRandom.hex(3)}") }
      .not_to have_enqueued_job(OnCall::AutoAddMembersJob)
  end
end
