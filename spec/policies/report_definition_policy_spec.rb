# frozen_string_literal: true

require "rails_helper"

RSpec.describe ReportDefinitionPolicy, type: :policy do
  def roster_definition
    create(
      :report_definition,
      resource_key: "employee_roster",
      columns: Reports::Resources::EmployeeRoster.column_keys,
      default_filters: {},
    )
  end

  def approval_status_definition
    create(
      :report_definition,
      resource_key: "timesheet_approval_status",
      columns: Reports::Resources::TimesheetApprovalStatus.column_keys,
      default_filters: {},
    )
  end

  def attendant_user
    employee = create(:employee, :employed)
    create(:user, person: employee.person)
  end

  it "denies a report whose resource the user cannot access" do
    user = employee_user_with_roles([:index, ReportDefinition], [:show, ReportDefinition])

    expect(described_class.new(user, roster_definition).show?).to be(false)
  end

  it "limits runnable ids to reports whose data the user can access" do
    user = employee_user_with_roles([:index, ReportDefinition], [:show, ReportDefinition], [:index, Employee])
    employee_report = roster_definition
    payroll_report = approval_status_definition

    runnable_ids = described_class::Scope.new(user, ReportDefinition.where(id: [employee_report.id, payroll_report.id])).runnable_ids

    expect(runnable_ids).to eq([employee_report.id])
  end

  it "allows a report when the user can access its resource" do
    user = employee_user_with_roles([:index, ReportDefinition], [:show, ReportDefinition], [:index, Employee])

    expect(described_class.new(user, roster_definition).show?).to be(true)
  end

  it "opens the hub to an attendant and lists only self-service reports" do
    user = attendant_user
    self_service_report = create(:report_definition)
    roster_report = roster_definition
    payroll_report = approval_status_definition

    runnable_ids = described_class::Scope.new(
      user,
      ReportDefinition.where(id: [self_service_report.id, roster_report.id, payroll_report.id]),
    ).runnable_ids

    expect(described_class.new(user, ReportDefinition).index?).to be(true)
    expect(runnable_ids).to eq([self_service_report.id])
  end

  it "keeps the hub closed to a client user" do
    client_user = create(:user, person: create(:client).person)

    expect(described_class.new(client_user, ReportDefinition).index?).to be(false)
    expect(described_class.new(client_user, create(:report_definition)).show?).to be(false)
  end
end
