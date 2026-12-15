# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::ReplaceIhssPeriodAssignments do
  def period_with_worked_hours(hours:, authorized: 40)
    employee = create(:employee, :employed)
    client = create(:client, ihss_authorized_hours: authorized)
    pay_period = create(
      :pay_period,
      starts_at: Time.zone.local(2024, 3, 16).beginning_of_day,
      ends_at: Time.zone.local(2024, 3, 31).end_of_day,
      finalized_at: nil,
    )
    timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
    event = create(
      :calendar_event,
      starts_at: Time.zone.local(2024, 3, 18, 9, 0, 0),
      ends_at: Time.zone.local(2024, 3, 18, 9, 0, 0) + hours.hours,
    )
    event.event_participants.create!(participant: client)
    create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)
    [pay_period, employee, client]
  end

  it "rejects assignments that exceed a client's monthly authorized hours" do
    pay_period, employee, client = period_with_worked_hours(hours: 16, authorized: 10)

    expect {
      described_class.call(
        period: pay_period,
        rows: [
          { employee_id: employee.id, client_id: client.id, hours: 12 },
        ],
      )
    }.to raise_error(Payroll::ReplaceIhssPeriodAssignments::AuthorizationExceeded)

    expect(Payroll::IhssPeriodAssignment.where(pay_period: pay_period)).to be_empty
  end

  it "rejects assignments that exceed the attendant's worked hours for the client" do
    pay_period, employee, client = period_with_worked_hours(hours: 8, authorized: 40)

    expect {
      described_class.call(
        period: pay_period,
        rows: [
          { employee_id: employee.id, client_id: client.id, hours: 10 },
        ],
      )
    }.to raise_error(Payroll::ReplaceIhssPeriodAssignments::WorkedHoursExceeded) { |error|
      expect(error.worked_hours).to eq(8.0)
      expect(error.assigned_hours).to eq(10.0)
    }

    expect(Payroll::IhssPeriodAssignment.where(pay_period: pay_period)).to be_empty
  end

  it "rejects any positive hours when the client has no monthly authorization" do
    pay_period = create(:pay_period, starts_at: Date.new(2024, 3, 16), ends_at: Date.new(2024, 3, 31), finalized_at: nil)
    employee = create(:employee)
    client = create(:client, ihss_authorized_hours: nil)

    expect {
      described_class.call(
        period: pay_period,
        rows: [
          { employee_id: employee.id, client_id: client.id, hours: 2 },
        ],
      )
    }.to raise_error(Payroll::ReplaceIhssPeriodAssignments::AuthorizationExceeded)
  end

  it "counts earlier periods in the same month against the monthly authorization" do
    Setting.ihss_assignment_mode = "period"
    employee = create(:employee, :employed)
    client = create(:client, ihss_authorized_hours: 10)
    first_period = create(:pay_period, starts_at: Date.new(2024, 3, 1), ends_at: Date.new(2024, 3, 15), finalized_at: nil)
    second_period = create(:pay_period, starts_at: Date.new(2024, 3, 16), ends_at: Date.new(2024, 3, 31), finalized_at: nil)
    create(:ihss_period_assignment, pay_period: first_period, employee: employee, client: client, hours: 8)
    first_timesheet = create(:timesheet, pay_period: first_period, employee: employee)
    first_event = create(
      :calendar_event,
      starts_at: Time.zone.local(2024, 3, 4, 9, 0, 0),
      ends_at: Time.zone.local(2024, 3, 4, 17, 0, 0),
    )
    first_event.event_participants.create!(participant: client)
    create(:shift, employee: employee, timesheet: first_timesheet, calendar_event: first_event, ihss: false)
    second_timesheet = create(:timesheet, pay_period: second_period, employee: employee)
    second_event = create(
      :calendar_event,
      starts_at: Time.zone.local(2024, 3, 18, 9, 0, 0),
      ends_at: Time.zone.local(2024, 3, 18, 17, 0, 0),
    )
    second_event.event_participants.create!(participant: client)
    create(:shift, employee: employee, timesheet: second_timesheet, calendar_event: second_event, ihss: false)

    expect {
      described_class.call(
        period: second_period,
        rows: [
          { employee_id: employee.id, client_id: client.id, hours: 4 },
        ],
      )
    }.to raise_error(Payroll::ReplaceIhssPeriodAssignments::AuthorizationExceeded) { |error|
      expect(error.remaining_hours).to eq(2.0)
      expect(error.month).to eq("2024-03")
    }

    expect(
      Payroll::IhssPeriodAssignmentBoard.remaining_authorized_for(period: second_period, client: client),
    ).to eq(2.0)
  end

  it "clears an assignment when hours are negative" do
    pay_period, employee, client = period_with_worked_hours(hours: 8, authorized: 20)
    create(
      :ihss_period_assignment,
      pay_period: pay_period,
      employee: employee,
      client: client,
      hours: 5,
    )

    described_class.call(
      period: pay_period,
      rows: [
        { employee_id: employee.id, client_id: client.id, hours: -1 },
      ],
    )

    expect(Payroll::IhssPeriodAssignment.where(pay_period: pay_period)).to be_empty
  end

  it "replaces one client's rows without deleting another client's assignments" do
    pay_period, employee, client = period_with_worked_hours(hours: 12, authorized: 20)
    other_employee = create(:employee, :employed)
    other_client = create(:client, ihss_authorized_hours: 20)
    other_timesheet = create(:timesheet, pay_period: pay_period, employee: other_employee)
    other_event = create(
      :calendar_event,
      starts_at: Time.zone.local(2024, 3, 19, 9, 0, 0),
      ends_at: Time.zone.local(2024, 3, 19, 21, 0, 0),
    )
    other_event.event_participants.create!(participant: other_client)
    create(:shift, employee: other_employee, timesheet: other_timesheet, calendar_event: other_event)
    create(
      :ihss_period_assignment,
      pay_period: pay_period,
      employee: employee,
      client: client,
      hours: 3,
    )
    create(
      :ihss_period_assignment,
      pay_period: pay_period,
      employee: other_employee,
      client: other_client,
      hours: 7,
    )

    described_class.call(
      period: pay_period,
      client_id: client.id,
      rows: [
        { employee_id: employee.id, client_id: client.id, hours: 9 },
      ],
    )

    expect(
      Payroll::IhssPeriodAssignment.find_by!(
        pay_period: pay_period,
        employee: employee,
        client: client,
      ).hours,
    ).to eq(9)
    expect(
      Payroll::IhssPeriodAssignment.find_by!(
        pay_period: pay_period,
        employee: other_employee,
        client: other_client,
      ).hours,
    ).to eq(7)
  end
end
