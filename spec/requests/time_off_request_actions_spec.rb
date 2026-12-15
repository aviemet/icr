# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Time off request actions", type: :request do
  include_context "with leave service types"
  include_context "with frozen time"

  def employee_user(roles:, employee: create(:employee, :employed))
    job_title = create(:job_title)
    roles.each { |action| job_title.add_role(action, TimeOff::Request) }
    employee.assign_job_title(job_title)
    [employee, create(:user, person: employee.person)]
  end

  let(:report) { create(:employee, :employed) }
  let(:starts_at) { 1.week.from_now.change(hour: 9) }
  let(:leave_params) {
    {
      kind: "pto",
      starts_at: starts_at.iso8601,
      ends_at: (starts_at + 8.hours).iso8601,
      hours_per_day: 8,
    }
  }

  describe "POST /time_off" do
    it "reports a validation error from the submit service" do
      _employee, user = employee_user(roles: %i[create show])
      sign_in user

      expect {
        post time_off_requests_path, params: { time_off_request: leave_params.merge(hours_per_day: 0) }
      }.not_to change(TimeOff::Request, :count)

      expect(response).to redirect_to(new_time_off_request_path)
      expect(flash[:alert]).to be_present
    end

    it "creates a pending request for the signed-in employee" do
      employee, user = employee_user(roles: %i[create show])
      sign_in user

      post time_off_requests_path, params: { time_off_request: leave_params }

      expect(TimeOff::Request.last.employee_id).to eq(employee.id)
      expect(TimeOff::Request.last).to be_pending
    end

    it "records approved leave when a manager files for a report" do
      manager, user = employee_user(roles: %i[create show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      sign_in user

      post time_off_requests_path, params: { time_off_request: leave_params.merge(employee_id: report.id) }

      request = TimeOff::Request.last
      expect(request.employee_id).to eq(report.id)
      expect(request).to be_approved
      expect(request.shift).to be_present
      expect(request.review_note).to include(manager.name)
    end

    it "refuses to file for an unrelated employee" do
      _employee, user = employee_user(roles: %i[create show])
      sign_in user

      expect {
        post time_off_requests_path, params: { time_off_request: leave_params.merge(employee_id: report.id) }
      }.not_to change(TimeOff::Request, :count)
    end
  end

  describe "deny and cancel" do
    let!(:pending_request) { create(:time_off_request, employee: report, starts_at: starts_at, ends_at: starts_at + 8.hours) }

    it "lets the primary manager deny with a note" do
      manager, user = employee_user(roles: %i[approve show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      sign_in user

      post deny_time_off_request_path(pending_request), params: { time_off_request: { review_note: "No cover" } }

      expect(pending_request.reload).to be_denied
      expect(pending_request.review_note).to eq("No cover")
      expect(response).to redirect_to(pending_time_off_requests_path)
    end

    it "lets an employee cancel their own pending request" do
      _employee, user = employee_user(roles: %i[update show], employee: report)
      sign_in user

      post cancel_time_off_request_path(pending_request)

      expect(pending_request.reload).to be_canceled
      expect(response).to redirect_to(time_off_requests_path)
    end
  end

  describe "GET /time_off/:id/conflicts" do
    it "lists overlapping work shifts for an approver" do
      manager, user = employee_user(roles: %i[approve show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      client = create(:client)
      create_shift_event(
        employee: report,
        client: client,
        starts_at: starts_at,
        ends_at: starts_at + 8.hours,
      )
      pending_request = create(
        :time_off_request,
        employee: report,
        starts_at: starts_at,
        ends_at: starts_at + 8.hours,
        hours: 8,
      )
      sign_in user

      get conflicts_time_off_request_path(pending_request)

      expect(response).to have_http_status(:ok)
      body = response.parsed_body
      expect(body.fetch("conflicts").size).to eq(1)
      expect(body.dig("conflicts", 0, "client_names")).to include(client.name)
    end
  end

  describe "POST /time_off/:id/approve" do
    it "blocks approve while overlapping work shifts remain" do
      manager, user = employee_user(roles: %i[approve show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      client = create(:client)
      create_shift_event(
        employee: report,
        client: client,
        starts_at: starts_at,
        ends_at: starts_at + 8.hours,
      )
      pending_request = create(
        :time_off_request,
        employee: report,
        starts_at: starts_at,
        ends_at: starts_at + 8.hours,
        hours: 8,
      )
      sign_in user

      post approve_time_off_request_path(pending_request)

      expect(pending_request.reload).to be_pending
      expect(flash[:alert].to_s).to include("Resolve conflicts")
      expect(response).to redirect_to(time_off_request_path(pending_request))
    end
  end

  describe "GET /time_off/:id" do
    it "renders the review page for an approver" do
      manager, user = employee_user(roles: %i[approve show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      pending_request = create(
        :time_off_request,
        employee: report,
        starts_at: starts_at,
        ends_at: starts_at + 8.hours,
        hours: 8,
      )
      sign_in user

      get time_off_request_path(pending_request)

      expect(response).to have_http_status(:ok)
      expect(inertia.component).to eq("TimeOff/Show")
      expect(inertia.props[:time_off_request][:id]).to eq(pending_request.id)
      expect(inertia.props[:can_approve]).to be(true)
    end
  end

  describe "GET /time_off" do
    it "renders my and team panels" do
      employee, user = employee_user(roles: %i[create show approve])
      create(:employees_manager, employee: report, manager: employee, primary: true)
      create(
        :time_off_request,
        employee: employee,
        starts_at: starts_at,
        ends_at: starts_at + 8.hours,
        hours: 8,
      )
      create(:time_off_request, employee: report, starts_at: starts_at, ends_at: starts_at + 8.hours)
      sign_in user

      get time_off_requests_path

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:my_requests].size).to eq(1)
      expect(inertia.props[:team_requests].size).to eq(1)
      expect(inertia.props[:show_team_panel]).to be(true)
      expect(inertia.props[:can_create]).to be(true)
      expect(inertia.props[:can_record_leave]).to be(true)
    end
  end

  describe "GET /time_off/pending" do
    it "lists upcoming team time off for a manager" do
      manager, user = employee_user(roles: %i[approve show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      create(:time_off_request, employee: report, starts_at: starts_at, ends_at: starts_at + 8.hours)
      sign_in user

      get pending_time_off_requests_path

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:team_requests].size).to eq(1)
    end
  end

  describe "GET /time_off/history" do
    it "lists all of the current employee requests" do
      employee, user = employee_user(roles: %i[create show])
      create(
        :time_off_request,
        employee: employee,
        status: :denied,
        starts_at: 2.weeks.ago,
        ends_at: 2.weeks.ago + 8.hours,
        reviewed_at: 2.weeks.ago,
      )
      create(
        :time_off_request,
        employee: employee,
        status: :pending,
        starts_at: starts_at,
        ends_at: starts_at + 8.hours,
      )
      sign_in user

      get history_time_off_requests_path

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:requests].size).to eq(2)
    end
  end

  describe "GET /time_off/new" do
    it "loads the record-leave form for a manager" do
      manager, user = employee_user(roles: %i[create show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      sign_in user

      get new_time_off_request_path(record_leave: true)

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:record_leave]).to be(true)
      expect(inertia.props[:managed_employees].pluck(:id)).to eq([report.id])
    end
  end
end
