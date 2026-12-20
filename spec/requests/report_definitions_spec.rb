# frozen_string_literal: true

require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/reports" do
  context "when signed in as an admin" do
    login_user(:admin)

    let!(:definition) { create(:report_definition) }

    describe "GET /index" do
      it "renders the hub with the catalog and the user's recent runs" do
        run = create(:report_request, report_definition: definition, requested_by: @user)
        create(:report_request, report_definition: definition)

        get report_definitions_url

        expect_inertia.to render_component "Reports/Index"
        expect(inertia.props[:report_definitions].pluck(:id)).to include(definition.id)
        expect(inertia.props[:recent_runs].pluck(:id)).to eq([run.id])
      end
    end

    describe "GET /show" do
      it "renders the run page by slug with only this report's runs" do
        run = create(:report_request, report_definition: definition, requested_by: @user)
        create(:report_request, report_definition: create(:report_definition), requested_by: @user)

        get report_definition_url(definition)

        expect_inertia.to render_component "Reports/Show"
        expect(inertia.props[:report_definition][:slug]).to eq(definition.slug)
        expect(inertia.props[:recent_runs].pluck(:id)).to eq([run.id])
      end
    end
  end

  context "when the user lacks access to a report's data" do
    let(:employee_definition) { create(:report_definition) }
    let(:payroll_definition) do
      create(
        :report_definition,
        resource_key: "timesheet_approval_status",
        columns: Reports::Resources::TimesheetApprovalStatus.column_keys,
        default_filters: {},
      )
    end

    before do
      job_title = create(:job_title)
      [[:index, ReportDefinition], [:show, ReportDefinition], [:index, Employee]].each do |action, resource|
        job_title.add_role(action, resource)
      end
      employee = create(:employee, :employed)
      employee.assign_job_title(job_title)
      sign_in create(:user, person: employee.person)
    end

    it "lists only the reports the user can run" do
      employee_definition
      payroll_definition

      get report_definitions_url

      ids = inertia.props[:report_definitions].pluck(:id)
      expect(ids).to include(employee_definition.id)
      expect(ids).not_to include(payroll_definition.id)
    end

    it "refuses the run page for a report the user cannot run" do
      get report_definition_url(payroll_definition)

      expect(response).not_to be_successful
    end
  end

  context "when signed in as an attendant without report permissions" do
    let(:self_service_definition) { create(:report_definition) }
    let(:roster_definition) do
      create(
        :report_definition,
        resource_key: "employee_roster",
        columns: Reports::Resources::EmployeeRoster.column_keys,
        default_filters: {},
      )
    end

    before do
      employee = create(:employee, :employed)
      sign_in create(:user, person: employee.person)
    end

    it "lists only self-service reports and opens their run page" do
      self_service_definition
      roster_definition

      get report_definitions_url

      ids = inertia.props[:report_definitions].pluck(:id)
      expect(ids).to include(self_service_definition.id)
      expect(ids).not_to include(roster_definition.id)
      expect(ReportDefinition.where(id: ids).map { |definition| definition.reportable.self_service? }).to all(be(true))

      get report_definition_url(self_service_definition)
      expect_inertia.to render_component "Reports/Show"

      get report_definition_url(roster_definition)
      expect(response).not_to be_successful
    end
  end
end
