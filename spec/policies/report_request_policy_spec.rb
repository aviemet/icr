# frozen_string_literal: true

require "rails_helper"

RSpec.describe ReportRequestPolicy, type: :policy do
  def employee_user_with_roles(*roles)
    job_title = create(:job_title)
    roles.each { |action, resource| job_title.add_role(action, resource) }
    employee = create(:employee, :employed)
    employee.assign_job_title(job_title)
    create(:user, person: create(:person, employee: employee))
  end

  it "scopes runs to the requester for job titles with report request index" do
    facilitator = employee_user_with_roles([:index, ReportRequest])
    director = employee_user_with_roles([:index, ReportRequest])
    own_run = create(:report_request, requested_by: facilitator)
    other_run = create(:report_request, requested_by: director)

    scope = Pundit.policy_scope(facilitator, ReportRequest)

    expect(scope).to include(own_run)
    expect(scope).not_to include(other_run)
  end

  it "shows every run to site admins" do
    admin = create(:user, :admin)
    run = create(:report_request, requested_by: create(:user))

    expect(Pundit.policy_scope(admin, ReportRequest)).to include(run)
    expect(described_class.new(admin, run).download?).to be(true)
  end

  it "allows download only by the requester" do
    requester = employee_user_with_roles([:index, ReportRequest], [:show, ReportRequest])
    colleague = employee_user_with_roles([:index, ReportRequest], [:show, ReportRequest])
    run = create(:report_request, requested_by: requester)

    expect(described_class.new(requester, run).download?).to be(true)
    expect(described_class.new(colleague, run).download?).to be(false)
  end
end
