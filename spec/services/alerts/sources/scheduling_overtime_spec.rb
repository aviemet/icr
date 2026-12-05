# frozen_string_literal: true

require "rails_helper"

RSpec.describe Alerts::Sources::SchedulingOvertime do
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

  it "lists unacknowledged overtime notices for admins" do
    admin = create(:user, :admin)
    employee = create(:employee, :employed)
    client = create(:client)
    event = build_shift_event(
      employee: employee,
      client: client,
      starts_at: Time.zone.parse("2026-11-16 09:00"),
      ends_at: Time.zone.parse("2026-11-16 17:00"),
    )
    notice = ShiftSchedulingNotice.create!(
      shift: event.shift,
      kinds: ["overtime"],
      explanation: "Coverage",
      overtime_hours: 2,
      created_by: admin,
    )

    alerts = described_class.call(admin)

    expect(alerts.map(&:key)).to eq(["scheduling_overtime_#{notice.id}"])
    expect(alerts.first.href).to eq(
      Rails.application.routes.url_helpers.acknowledge_shift_scheduling_notice_path(notice),
    )
  end

  it "hides overtime notices from non-admins" do
    user = create(:user)
    employee = create(:employee, :employed)
    client = create(:client)
    event = build_shift_event(
      employee: employee,
      client: client,
      starts_at: Time.zone.parse("2026-11-16 09:00"),
      ends_at: Time.zone.parse("2026-11-16 17:00"),
    )
    ShiftSchedulingNotice.create!(
      shift: event.shift,
      kinds: ["overtime"],
      explanation: "Coverage",
      overtime_hours: 2,
      created_by: user,
    )

    expect(described_class.call(user)).to eq([])
  end

  it "drops acknowledged overtime notices from the collector" do
    admin = create(:user, :admin)
    employee = create(:employee, :employed)
    client = create(:client)
    event = build_shift_event(
      employee: employee,
      client: client,
      starts_at: Time.zone.parse("2026-11-16 09:00"),
      ends_at: Time.zone.parse("2026-11-16 17:00"),
    )
    notice = ShiftSchedulingNotice.create!(
      shift: event.shift,
      kinds: ["overtime"],
      explanation: "Coverage",
      overtime_hours: 2,
      created_by: admin,
    )
    notice.acknowledge!(admin)

    expect(described_class.call(admin)).to eq([])
  end
end
