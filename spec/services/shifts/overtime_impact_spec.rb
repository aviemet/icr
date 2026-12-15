# frozen_string_literal: true

require "rails_helper"

RSpec.describe Shifts::OvertimeImpact do
  around do |example|
    Setting.schedule_overtime_alerts_enabled = true
    Setting.overtime_daily_hours = 8
    Setting.overtime_weekly_hours = 40
    example.run
  ensure
    Setting.schedule_overtime_alerts_enabled = false
  end

  it "reports an overtime increase when a draft pushes past daily overtime" do
    employee = create(:employee, :employed)
    client = create(:client)
    day = Time.zone.parse("2026-11-16 09:00")
    create_shift_event(
      employee: employee,
      client: client,
      starts_at: day,
      ends_at: day + 8.hours,
    )

    warning = described_class.call(
      employee_id: employee.id,
      starts_at: day + 9.hours,
      ends_at: day + 13.hours,
      service_type_id: ServiceType.find_by(slug: "regular")&.id,
      client_ids: [client.id],
    )

    expect(warning).to be_present
    expect(warning.kind).to eq("overtime")
    expect(warning.overtime_hours).to be > 0
  end

  it "explains the added overtime with the period hours and the rule that fired" do
    employee = create(:employee, :employed)
    client = create(:client)
    day = Time.zone.parse("2026-11-16 09:00")
    create_shift_event(
      employee: employee,
      client: client,
      starts_at: day,
      ends_at: day + 8.hours,
    )

    warning = described_class.call(
      employee_id: employee.id,
      starts_at: day + 9.hours,
      ends_at: day + 13.hours,
      service_type_id: ServiceType.find_by(slug: "regular")&.id,
      client_ids: [client.id],
    )
    explanation = warning.explanation

    expect(explanation).to include(
      policy: "standard",
      period_hours_before: 8.0,
      period_hours_after: 12.0,
    )
    expect(explanation[:triggers].map { |row| [row[:rule], row[:date], row[:hours_before], row[:hours_after]] })
      .to eq([["daily", "2026-11-16", 8.0, 12.0]])
    expect(explanation[:triggers].sum { |row| row[:overtime_hours] }).to eq(warning.overtime_hours)
    expect(explanation[:triggers].sum { |row| row[:double_time_hours] }).to eq(warning.double_time_hours)
  end

  it "leaves the edited shift out of the hours it is compared against" do
    employee = create(:employee, :employed)
    client = create(:client)
    day = Time.zone.parse("2026-11-16 09:00")
    edited = create_shift_event(
      employee: employee,
      client: client,
      starts_at: day,
      ends_at: day + 8.hours,
    )

    warning = described_class.call(
      employee_id: employee.id,
      starts_at: day,
      ends_at: day + 10.hours,
      service_type_id: ServiceType.find_by(slug: "regular")&.id,
      client_ids: [client.id],
      exclude_shift_id: edited.shift.id,
    )

    expect(warning.explanation).to include(period_hours_before: 0.0, period_hours_after: 10.0)
    expect(warning.explanation[:triggers].pluck(:overtime_hours)).to eq([2.0])
  end

  it "returns nil when overtime alerts are disabled" do
    Setting.schedule_overtime_alerts_enabled = false
    employee = create(:employee, :employed)
    client = create(:client)
    day = Time.zone.parse("2026-11-16 09:00")

    warning = described_class.call(
      employee_id: employee.id,
      starts_at: day,
      ends_at: day + 12.hours,
      client_ids: [client.id],
    )

    expect(warning).to be_nil
  end

  it "reports overtime for a batch of drafts that together cross the daily threshold" do
    employee = create(:employee, :employed)
    client = create(:client)
    day = Time.zone.parse("2026-11-16 09:00")
    service_type_id = ServiceType.find_by(slug: "regular")&.id

    warnings = described_class.warnings_for_drafts([
      {
        employee_id: employee.id,
        starts_at: day,
        ends_at: day + 5.hours,
        service_type_id: service_type_id,
        client_ids: [client.id],
      },
      {
        employee_id: employee.id,
        starts_at: day + 6.hours,
        ends_at: day + 10.hours,
        service_type_id: service_type_id,
        client_ids: [client.id],
      },
    ])

    expect(warnings.size).to eq(1)
    expect(warnings.first.overtime_hours).to be > 0
  end

  it "reports daily overtime from the hours engine for a 38-hour weekly draft batch" do
    employee = create(:employee, :employed)
    client = create(:client)
    monday = Time.zone.parse("2026-11-16 09:00")
    service_type_id = ServiceType.find_by(slug: "regular")&.id
    drafts = [0, 1, 2, 3, 4].map do |offset|
      day = monday + offset.days
      {
        employee_id: employee.id,
        starts_at: day,
        ends_at: day + 6.hours,
        service_type_id: service_type_id,
        client_ids: [client.id],
      }
    end
    [0, 2].each do |offset|
      day = monday.beginning_of_day + offset.days + 18.hours
      drafts << {
        employee_id: employee.id,
        starts_at: day,
        ends_at: day + 4.hours,
        service_type_id: service_type_id,
        client_ids: [client.id],
      }
    end

    warnings = described_class.warnings_for_drafts(drafts)
    warning = warnings.first

    expect(warnings.size).to eq(1)
    expect(warning.overtime_hours).to eq(4.0)
    expect(warning.explanation[:period_hours_after]).to eq(38.0)
    expect(warning.explanation[:triggers].sum { |row| row[:overtime_hours] }).to eq(4.0)
  end

  it "classifies IHSS drafts with the same IHSS flag the saved shift will have" do
    Setting.ihss_co_employer = false
    Setting.ihss_assignment_mode = "shift"
    employee = create(:employee, :employed)
    client = create(:client, ihss_authorized_hours: 80)
    day = Time.zone.parse("2026-11-16 09:00")
    event = create_shift_event(
      employee: employee,
      client: client,
      starts_at: day,
      ends_at: day + 8.hours,
    )
    event.shift.update!(ihss: true)

    warning = described_class.call(
      employee_id: employee.id,
      starts_at: day + 9.hours,
      ends_at: day + 13.hours,
      service_type_id: ServiceType.find_by(slug: "regular")&.id,
      client_ids: [client.id],
      ihss: true,
    )

    expect(warning).to be_nil
  ensure
    Setting.ihss_co_employer = true
  end

  it "returns nil when the draft does not increase overtime" do
    employee = create(:employee, :employed)
    client = create(:client)
    day = Time.zone.parse("2026-11-16 09:00")

    warning = described_class.call(
      employee_id: employee.id,
      starts_at: day,
      ends_at: day + 4.hours,
      client_ids: [client.id],
    )

    expect(warning).to be_nil
  end
end
