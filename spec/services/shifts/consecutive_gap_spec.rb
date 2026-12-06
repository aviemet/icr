# frozen_string_literal: true

require "rails_helper"

RSpec.describe Shifts::ConsecutiveGap do
  def build_shift_event(employee:, starts_at:, ends_at:, client:)
    event = Calendar::Event.new(
      starts_at: starts_at,
      ends_at: ends_at,
      category_id: Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category|
        category.system = true
      }.id,
    )
    event.event_participants.build(participant: client)
    ClientsAttendant.find_or_create_by!(client: client, attendant: employee) do |assignment|
      assignment.starts_at = 4.years.ago
    end
    event.build_shift(
      employee: employee,
      service_type: ServiceType.find_by(slug: "regular") || create(:service_type, :system),
    )
    event.save!
    event
  end

  around do |example|
    Setting.schedule_gap_alerts_enabled = true
    Setting.schedule_gap_alert_minutes = 120
    example.run
  ensure
    Setting.schedule_gap_alerts_enabled = false
    Setting.schedule_gap_alert_minutes = 120
  end

  it "warns when the gap is under the threshold" do
    employee = create(:employee, :employed)
    client = create(:client)
    first_end = Time.zone.parse("2026-11-16 09:00")
    build_shift_event(
      employee: employee,
      client: client,
      starts_at: first_end - 4.hours,
      ends_at: first_end,
    )

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: first_end + 30.minutes,
      ends_at: first_end + 4.hours,
    )

    expect(warnings.size).to eq(1)
    expect(warnings.first.gap_minutes).to eq(30)
    expect(warnings.first.neighbor_client_names).to include(client.name)
  end

  it "warns when shifts abut" do
    employee = create(:employee, :employed)
    client = create(:client)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    build_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at,
      ends_at: ends_at + 4.hours,
    )

    expect(warnings.first.gap_minutes).to eq(0)
  end

  it "stays quiet when the gap meets or exceeds the threshold" do
    employee = create(:employee, :employed)
    client = create(:client)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    build_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at + 2.hours,
      ends_at: ends_at + 6.hours,
    )

    expect(warnings).to eq([])
  end

  it "skips natural support shifts and excludes the edited event" do
    employee = create(:employee, :employed)
    client = create(:client)
    starts_at = Time.zone.parse("2026-11-16 09:00")
    existing = build_shift_event(
      employee: employee,
      client: client,
      starts_at: starts_at,
      ends_at: starts_at + 4.hours,
    )

    support_event = Calendar::Event.new(
      starts_at: starts_at + 4.hours,
      ends_at: starts_at + 8.hours,
      category_id: existing.category_id,
    )
    support_event.event_participants.build(participant: client)
    support_event.build_shift(
      employee: nil,
      support_contact: create(:client_support_contact, client: client),
      service_type: ServiceType.find_by(slug: "regular") || create(:service_type, :system),
    )
    support_event.save!

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: starts_at,
      ends_at: starts_at + 4.hours,
      exclude_event_id: existing.id,
    )

    expect(warnings).to eq([])
  end

  it "returns nothing when gap alerts are disabled" do
    Setting.schedule_gap_alerts_enabled = false
    employee = create(:employee, :employed)
    client = create(:client)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    build_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at + 15.minutes,
      ends_at: ends_at + 4.hours,
    )

    expect(warnings).to eq([])
  end
end
