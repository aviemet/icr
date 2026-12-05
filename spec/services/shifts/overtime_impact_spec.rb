# frozen_string_literal: true

require "rails_helper"

RSpec.describe Shifts::OvertimeImpact do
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
    build_shift_event(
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
