# frozen_string_literal: true

require "rails_helper"

RSpec.describe "TimeOffRequests", type: :request do
  include_context "with frozen time"

  before do
    Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
    %w[vacation sick].each do |slug|
      ServiceType.find_or_create_by!(slug: slug) do |service_type|
        service_type.name = slug.capitalize
        service_type.system = true
        service_type.billable = false
        service_type.payable = true
        service_type.color = "#B45309"
        service_type.position = 0
      end
    end
  end

  it "lets an employee submit a time off request" do
    job_title = create(:job_title)
    job_title.add_role(:create, TimeOff::Request)
    job_title.add_role(:show, TimeOff::Request)
    job_title.add_role(:update, TimeOff::Request)
    employee = create(:employee, :employed)
    employee.assign_job_title(job_title)
    user = create(:user, person: employee.person)
    sign_in user

    expect {
      post time_off_requests_path, params: {
        time_off_request: {
          kind: "pto",
          starts_at: 1.week.from_now.change(hour: 9).iso8601,
          ends_at: 1.week.from_now.change(hour: 17).iso8601,
          hours_per_day: 8,
        },
      }
    }.to change(TimeOff::Request, :count).by(1)

    expect(response).to redirect_to(time_off_requests_path)
    expect(TimeOff::Request.last).to be_pending
  end

  it "lets a primary manager approve a pending request" do
    job_title = create(:job_title)
    job_title.add_role(:approve, TimeOff::Request)
    job_title.add_role(:show, TimeOff::Request)
    manager = create(:employee, :employed)
    manager.assign_job_title(job_title)
    report = create(:employee, :employed)
    create(:employees_manager, employee: report, manager: manager, primary: true)
    request = create(
      :time_off_request,
      employee: report,
      kind: :pto,
      hours: 8,
      starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0),
      ends_at: Time.zone.local(2024, 3, 15, 17, 0, 0),
    )
    user = create(:user, person: manager.person)
    sign_in user

    post approve_time_off_request_path(request)

    expect(response).to redirect_to(pending_time_off_requests_path)
    expect(request.reload).to be_approved
    expect(request.shift).to be_present
  end

  it "lists each team upcoming request once for an org-index manager on the landing hub" do
    job_title = create(:job_title)
    job_title.add_role(:approve, TimeOff::Request)
    job_title.add_role(:index, TimeOff::Request)
    job_title.add_role(:show, TimeOff::Request)
    job_title.add_role(:create, TimeOff::Request)
    manager = create(:employee, :employed)
    manager.assign_job_title(job_title)
    report = create(:employee, :employed)
    create(:employees_manager, employee: report, manager: manager, primary: true)
    report_request = create(
      :time_off_request,
      employee: report,
      kind: :pto,
      hours: 8,
      starts_at: 1.week.from_now.change(hour: 9),
      ends_at: 1.week.from_now.change(hour: 17),
      status: :pending,
    )
    other = create(
      :time_off_request,
      employee: create(:employee, :employed),
      kind: :sick,
      hours: 4,
      starts_at: 2.weeks.from_now.change(hour: 9),
      ends_at: 2.weeks.from_now.change(hour: 13),
      status: :pending,
    )
    user = create(:user, person: manager.person)
    sign_in user

    get time_off_requests_path

    expect(response).to be_successful
    expect_inertia.to render_component "TimeOff/Index"
    props = inertia.props.deep_symbolize_keys
    team_ids = props.fetch(:team_requests).map { |row| row.fetch(:id).to_s }

    expect(team_ids).to contain_exactly(report_request.id.to_s, other.id.to_s)
    expect(props.fetch(:show_team_panel)).to be(true)
  end

  it "shows the team panel for a site admin without an employee record" do
    report = create(:employee, :employed)
    report_request = create(
      :time_off_request,
      employee: report,
      kind: :pto,
      hours: 8,
      starts_at: 1.week.from_now.change(hour: 9),
      ends_at: 1.week.from_now.change(hour: 17),
      status: :pending,
    )
    user = create(:user, :admin)
    sign_in user

    get time_off_requests_path

    expect(response).to be_successful
    props = inertia.props.deep_symbolize_keys
    team_ids = props.fetch(:team_requests).map { |row| row.fetch(:id).to_s }

    expect(props.fetch(:show_team_panel)).to be(true)
    expect(team_ids).to contain_exactly(report_request.id.to_s)
  end

  it "preselects the requested employee when recording leave" do
    job_title = create(:job_title)
    job_title.add_role(:create, TimeOff::Request)
    job_title.add_role(:index, TimeOff::Request)
    manager = create(:employee, :employed)
    manager.assign_job_title(job_title)
    report = create(:employee, :employed)
    sign_in create(:user, person: manager.person)

    get new_time_off_request_path(record_leave: true, employee_id: report.id)

    expect(response).to be_successful
    expect(inertia.props.deep_symbolize_keys.fetch(:selected_employee_id)).to eq(report.id)
  end

  it "ignores an employee outside the managed set when recording leave" do
    job_title = create(:job_title)
    job_title.add_role(:create, TimeOff::Request)
    manager = create(:employee, :employed)
    manager.assign_job_title(job_title)
    report = create(:employee, :employed)
    create(:employees_manager, employee: report, manager: manager, primary: true)
    other = create(:employee, :employed)
    sign_in create(:user, person: manager.person)

    get new_time_off_request_path(record_leave: true, employee_id: other.id)

    expect(response).to be_successful
    expect(inertia.props.deep_symbolize_keys.fetch(:selected_employee_id)).to be_nil
  end
end
