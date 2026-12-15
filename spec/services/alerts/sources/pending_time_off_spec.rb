# frozen_string_literal: true

require "rails_helper"

RSpec.describe Alerts::Sources::PendingTimeOff do
  def employee_with_roles(*actions)
    employee = create(:employee, :employed)
    job_title = create(:job_title)
    actions.each { |action| job_title.add_role(action, TimeOff::Request) }
    employee.assign_job_title(job_title)
    user = create(:user, person: employee.person)
    [employee, user]
  end

  it "lists pending requests for a primary manager with approve grant" do
    manager, user = employee_with_roles(:approve, :show)
    report = create(:employee, :employed)
    create(:employees_manager, employee: report, manager: manager, primary: true)
    request = create(:time_off_request, employee: report, status: :pending)

    alerts = described_class.call(user)

    expect(alerts.map(&:key)).to eq(["time_off_pending_#{request.id}"])
    expect(alerts.first.href).to eq(Rails.application.routes.url_helpers.pending_time_off_requests_path)
  end

  it "hides pending requests from someone without approve grant" do
    _employee, user = employee_with_roles(:show)
    report = create(:employee, :employed)
    create(:time_off_request, employee: report, status: :pending)

    expect(described_class.call(user)).to eq([])
  end
end
