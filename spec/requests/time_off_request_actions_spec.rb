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
  let(:leave_params) { { kind: "pto", starts_at: starts_at.iso8601, hours: 8 } }

  describe "POST /time_off_requests" do
    it "reports a validation error from the submit service" do
      _employee, user = employee_user(roles: %i[create show])
      sign_in user

      expect {
        post time_off_requests_path, params: { time_off_request: leave_params.merge(hours: 0) }
      }.not_to change(TimeOff::Request, :count)

      expect(response).to redirect_to(time_off_requests_path)
      expect(flash[:alert]).to be_present
    end

    it "lets a manager of the employee file on their behalf" do
      manager, user = employee_user(roles: %i[create show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      sign_in user

      post time_off_requests_path, params: { time_off_request: leave_params.merge(employee_id: report.id) }

      expect(TimeOff::Request.last.employee_id).to eq(report.id)
    end

    it "refuses to file for an unrelated employee" do
      _employee, user = employee_user(roles: %i[create show])
      sign_in user

      expect {
        post time_off_requests_path, params: { time_off_request: leave_params.merge(employee_id: report.id) }
      }.not_to change(TimeOff::Request, :count)
    end
  end

  describe "POST /time_off_requests/manager_leave" do
    it "records approved leave with a shift for a managed employee" do
      manager, user = employee_user(roles: %i[create show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      sign_in user

      post manager_leave_time_off_requests_path, params: { time_off_request: leave_params.merge(employee_id: report.id) }

      request = TimeOff::Request.last
      expect(request).to be_approved
      expect(request.shift).to be_present
      expect(response).to redirect_to(time_off_requests_path)
    end

    it "reports a service error instead of failing" do
      manager, user = employee_user(roles: %i[create show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      sign_in user

      post manager_leave_time_off_requests_path, params: { time_off_request: leave_params.merge(employee_id: report.id, kind: "jury") }

      expect(flash[:alert]).to be_present
      expect(TimeOff::Request.count).to eq(0)
    end

    it "refuses someone who does not manage the employee" do
      _employee, user = employee_user(roles: %i[create show])
      sign_in user

      post manager_leave_time_off_requests_path, params: { time_off_request: leave_params.merge(employee_id: report.id) }

      expect(TimeOff::Request.count).to eq(0)
    end

    it "lets an org-wide index holder record leave for anyone" do
      _employee, user = employee_user(roles: %i[create show index])
      sign_in user

      post manager_leave_time_off_requests_path, params: { time_off_request: leave_params.merge(employee_id: report.id) }

      expect(TimeOff::Request.last.employee_id).to eq(report.id)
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
    end

    it "reports an error when denying a request that was already reviewed" do
      manager, user = employee_user(roles: %i[approve show])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      pending_request.update!(status: :approved)
      sign_in user

      post deny_time_off_request_path(pending_request)

      expect(pending_request.reload).to be_approved
      expect(flash[:alert]).to be_present
    end

    it "lets an employee cancel their own pending request" do
      _employee, user = employee_user(roles: %i[update show], employee: report)
      sign_in user

      post cancel_time_off_request_path(pending_request)

      expect(pending_request.reload).to be_canceled
    end

    it "refuses cancel by someone else" do
      _employee, user = employee_user(roles: %i[update show])
      sign_in user

      post cancel_time_off_request_path(pending_request)

      expect(pending_request.reload).to be_pending
    end

    it "refuses deny from a manager who is not the primary manager" do
      other_manager, user = employee_user(roles: %i[approve show])
      create(:employees_manager, employee: report, manager: other_manager, primary: false)
      sign_in user

      post deny_time_off_request_path(pending_request)

      expect(pending_request.reload).to be_pending
    end
  end

  describe "GET /time_off_requests" do
    it "gives an administrator without an employee record empty queues and no manager leave" do
      sign_in create(:user, :admin)

      get time_off_requests_path

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:my_requests]).to be_empty
      expect(inertia.props[:pending_queue]).to be_empty
      expect(inertia.props[:can_manager_leave]).to be(false)
    end

    it "serializes my requests with the employee person" do
      employee, user = employee_user(roles: %i[create show])
      create(:time_off_request, employee: employee)
      sign_in user

      get time_off_requests_path

      expect(inertia.props[:my_requests].first.dig(:employee, :person, :name)).to eq(employee.person.name)
    end

    it "limits managed employees to direct reports for a manager without org-wide index" do
      manager, user = employee_user(roles: %i[create show approve])
      create(:employees_manager, employee: report, manager: manager, primary: true)
      create(:employee, :employed)
      sign_in user

      get time_off_requests_path

      expect(inertia.props[:managed_employees].pluck(:id)).to eq([report.id])
      expect(inertia.props[:can_manager_leave]).to be(true)
    end

    it "lists every active employee for an org-wide index holder" do
      employee, user = employee_user(roles: %i[create show approve index])
      other = create(:employee, :employed)
      sign_in user

      get time_off_requests_path

      expect(inertia.props[:managed_employees].pluck(:id)).to include(employee.id, other.id)
    end
  end
end
