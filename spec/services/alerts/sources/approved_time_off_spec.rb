# frozen_string_literal: true

require "rails_helper"

RSpec.describe Alerts::Sources::ApprovedTimeOff do
  it "lists the employee's upcoming approved leave" do
    employee = create(:employee, :employed)
    user = create(:user, person: employee.person)
    starts_at = Time.zone.now.beginning_of_day + 1.day
    request = create(
      :time_off_request,
      employee: employee,
      status: :approved,
      starts_at: starts_at,
      ends_at: starts_at + 8.hours,
      reviewed_at: Time.current,
    )

    alerts = described_class.call(user)

    expect(alerts.map(&:key)).to eq(["time_off_approved_#{request.id}"])
    expect(alerts.first.severity).to eq("info")
  end

  it "drops approved leave that has already ended" do
    employee = create(:employee, :employed)
    user = create(:user, person: employee.person)
    starts_at = 3.days.ago
    create(
      :time_off_request,
      employee: employee,
      status: :approved,
      starts_at: starts_at,
      ends_at: starts_at + 8.hours,
      reviewed_at: starts_at,
    )

    expect(described_class.call(user)).to eq([])
  end
end
