# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::IhssPeriodAssignmentBoard do
  def period_with_pair(overnight: false)
    Setting.ihss_assignment_mode = "period"
    employee = create(:employee, :employed)
    client = create(:client, ihss_authorized_hours: 40)
    pay_period = create(
      :pay_period,
      starts_at: Time.zone.local(2024, 3, 16).beginning_of_day,
      ends_at: Time.zone.local(2024, 3, 31).end_of_day,
      finalized_at: nil,
    )
    timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
    service_type = if overnight
                     ServiceType.find_or_create_by!(name: "Overnight") do |row|
                       row.assign_attributes(
                         billable: true,
                         payable: true,
                         assignable: true,
                         color: "#15803D",
                       )
                     end
                   end
    event = create(
      :calendar_event,
      starts_at: Time.zone.local(2024, 3, 18, 22, 0, 0),
      ends_at: Time.zone.local(2024, 3, 19, 6, 0, 0),
    )
    event.event_participants.create!(participant: client)
    create(
      :shift,
      employee: employee,
      timesheet: timesheet,
      calendar_event: event,
      service_type: service_type,
    )
    [pay_period, employee, client]
  end

  it "keeps assignment row keys lockstep with worked hours and suggestions" do
    Setting.ihss_overnight_service_type_slugs = []
    pay_period, employee, client = period_with_pair
    board = described_class.call(period: pay_period)
    row = board[:assignment_rows].sole

    expect(row[:employee_id]).to eq(employee.id.to_s)
    expect(row[:client_id]).to eq(client.id.to_s)
    expect(row[:worked_hours]).to eq(8.0)
    expect(row[:suggested_hours]).to eq(8.0)
    expect(board[:period_hours_by_client].keys).to eq([client.id.to_s])
    expect(board[:client_summaries].pluck(:client_id)).to eq([client.id.to_s])
    expect(board[:weeks_factor]).to eq((31 / 7.0).round(2))
    expect(board[:period_weeks]).to eq((((Date.new(2024, 3, 31) - Date.new(2024, 3, 16)).to_i + 1) / 7.0).round(2))
    expect(board[:bucket_mode]).to eq("total")
  end

  it "splits worked hours into overnight and day buckets when overnight types are configured" do
    Setting.ihss_overnight_service_type_slugs = ["overnight"]
    pay_period, employee, client = period_with_pair(overnight: true)
    board = described_class.call(period: pay_period)
    row = board[:assignment_rows].sole

    expect(row[:employee_id]).to eq(employee.id.to_s)
    expect(row[:client_id]).to eq(client.id.to_s)
    expect(row[:worked_overnight_hours]).to eq(8.0)
    expect(row[:worked_day_hours]).to eq(0.0)
    expect(board[:bucket_mode]).to eq("overnight_day")
  end

  it "loads assignment rows for one client when client_id is given" do
    pay_period, employee, client = period_with_pair
    other_client = create(:client, ihss_authorized_hours: 40)
    other_employee = create(:employee, :employed)
    other_timesheet = create(:timesheet, pay_period: pay_period, employee: other_employee)
    other_event = create(
      :calendar_event,
      starts_at: Time.zone.local(2024, 3, 19, 9, 0, 0),
      ends_at: Time.zone.local(2024, 3, 19, 17, 0, 0),
    )
    other_event.event_participants.create!(participant: other_client)
    create(:shift, employee: other_employee, timesheet: other_timesheet, calendar_event: other_event)

    board = described_class.call(period: pay_period, client_id: client.id)

    expect(board[:assignment_rows].pluck(:client_id)).to eq([client.id.to_s])
    expect(board[:assignment_rows].pluck(:employee_id)).to eq([employee.id.to_s])
    expect(board[:client_summaries].pluck(:client_id)).to eq([client.id.to_s])
  end
end
