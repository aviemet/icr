# frozen_string_literal: true

require "rails_helper"

RSpec.describe ReportDefinitionPolicy, type: :policy do
  def employee_user_with_roles(*roles)
    job_title = create(:job_title)
    roles.each { |action, resource| job_title.add_role(action, resource) }
    employee = create(:employee, :employed)
    employee.assign_job_title(job_title)
    create(:user, person: create(:person, employee: employee))
  end

  it "denies a report whose resource the user cannot access" do
    user = employee_user_with_roles([:index, ReportDefinition], [:show, ReportDefinition])
    definition = create(:report_definition)

    expect(described_class.new(user, definition).show?).to be(false)
  end

  it "limits runnable ids to reports whose data the user can access" do
    user = employee_user_with_roles([:index, ReportDefinition], [:show, ReportDefinition], [:index, Employee])
    employee_report = create(:report_definition)
    payroll_report = create(
      :report_definition,
      resource_key: "payroll_hours_summary",
      columns: Reports::Resources::PayrollHoursSummary.column_keys,
      default_filters: {},
    )

    runnable_ids = described_class::Scope.new(user, ReportDefinition.where(id: [employee_report.id, payroll_report.id])).runnable_ids

    expect(runnable_ids).to eq([employee_report.id])
  end

  it "allows a report when the user can access its resource" do
    user = employee_user_with_roles([:index, ReportDefinition], [:show, ReportDefinition], [:index, Employee])
    definition = create(:report_definition)

    expect(described_class.new(user, definition).show?).to be(true)
  end
end
