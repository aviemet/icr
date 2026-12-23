require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/operations" do
  def sign_in_with_roles(*roles)
    job_title = create(:job_title)
    roles.each { |action, resource| job_title.add_role(action, resource) }
    employee = create(:employee, :employed, employment_job_title: job_title)
    sign_in create(:user, person: employee.person)
  end

  it "redirects a user who can open no operations tab" do
    sign_in_with_roles

    get operations_url

    expect(response).to redirect_to(root_path)
  end

  it "renders with nil sections for tabs the user cannot open" do
    sign_in_with_roles([:index, Doctor])

    get operations_url

    expect(response).to have_http_status(:ok)
    expect_inertia.to render_component "Operations/Show"
    expect(inertia.props[:incidents]).to be_nil
    expect(inertia.props[:on_call]).to be_nil
    expect(inertia.props[:medications]).to be_nil
  end

  context "when signed in as an admin" do
    login_admin

    it "counts open incident reports to match the open filter on the incident list" do
      create(:incident_report, agency_notified_at: nil)
      create(:incident_report)
      create(:incident_report, finalized_at: Time.current)

      get operations_url
      incidents = inertia.props[:incidents]

      get incident_reports_url(status: "open")
      open_ids = inertia.props[:incident_reports].pluck(:id)

      expect(incidents[:open_count]).to eq(2)
      expect(incidents[:awaiting_agency_count]).to eq(1)
      expect(open_ids.size).to eq(incidents[:open_count])
      expect(inertia.props[:pagination][:count]).to eq(incidents[:open_count])
    end
  end

  context "with on-call log entries" do
    let(:job_title) { create(:job_title) }
    let(:facilitator) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }

    around { |example| travel_to(pacific_time(2026, 12, 10, 10, 0)) { example.run } }

    before do
      %i[index show create update].each { |action| job_title.add_role(action, OnCall::LogEntry) }
      enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
      set_rotation_members!([facilitator])
      OnCall::Periods::EnsureThrough.call(now: pacific_time(2026, 11, 30, 1, 0))
      sign_in create(:user, person: facilitator.person)
    end

    it "counts calls in the window to match the log filtered by that window" do
      OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 9, 12, 0), caller_name: "Recent", summary: "Help")
      OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 1, 12, 0), caller_name: "Old", summary: "Help")

      get operations_url
      on_call = inertia.props[:on_call]

      get on_call_log_entries_url(
        adv: true,
        occurred_at: { start: on_call[:window_start], end: on_call[:window_end], type: "range" },
      )

      expect(on_call[:recent_count]).to eq(1)
      expect(inertia.props[:pagination][:count]).to eq(on_call[:recent_count])
    end
  end
end
