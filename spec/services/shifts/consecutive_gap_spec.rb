# frozen_string_literal: true

require "rails_helper"

RSpec.describe Shifts::ConsecutiveGap do
  around do |example|
    Setting.schedule_gap_alerts_enabled = true
    Setting.schedule_gap_alert_minutes = 120
    example.run
  ensure
    Setting.schedule_gap_alerts_enabled = false
    Setting.schedule_gap_alert_minutes = 120
  end

  let(:ends_at) { Time.zone.parse("2026-11-16 17:00") }

  it "warns when the gap to a different client is under the threshold" do
    employee = create(:employee, :employed)
    neighbor_client = create(:client)
    draft_client = create(:client)
    first_end = Time.zone.parse("2026-11-16 09:00")
    create_shift_event(
      employee: employee,
      client: neighbor_client,
      starts_at: first_end - 4.hours,
      ends_at: first_end,
    )

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: first_end + 30.minutes,
      ends_at: first_end + 4.hours,
      client_ids: [draft_client.id],
    )

    expect(warnings.size).to eq(1)
    expect(warnings.first.gap_minutes).to eq(30)
    expect(warnings.first.neighbor_client_names).to include(neighbor_client.name)
  end

  it "warns when shifts for different clients abut" do
    employee = create(:employee, :employed)
    create_shift_event(
      employee: employee,
      client: create(:client),
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at,
      ends_at: ends_at + 4.hours,
      client_ids: [create(:client).id],
    )

    expect(warnings.first.gap_minutes).to eq(0)
  end

  it "stays quiet for abutting and nearby shifts for the same client" do
    employee = create(:employee, :employed)
    client = create(:client)
    create_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    abutting = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at,
      ends_at: ends_at + 4.hours,
      client_ids: [client.id],
    )
    nearby = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at + 15.minutes,
      ends_at: ends_at + 4.hours,
      client_ids: [client.id],
    )

    expect(abutting).to eq([])
    expect(nearby).to eq([])
  end

  it "stays quiet when the gap meets or exceeds the threshold" do
    employee = create(:employee, :employed)
    create_shift_event(
      employee: employee,
      client: create(:client),
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at + 2.hours,
      ends_at: ends_at + 6.hours,
      client_ids: [create(:client).id],
    )

    expect(warnings).to eq([])
  end

  it "treats a shared household member as the same client" do
    employee = create(:employee, :employed)
    household = create(:household)
    first = create(:client)
    second = create(:client)
    [first, second].each do |member|
      create(:households_client, household: household, client: member, starts_at: ends_at.to_date - 30)
    end
    event = build_shift_event(
      employee: employee,
      client: first,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )
    event.event_participants.build(participant: second)
    event.save!

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at,
      ends_at: ends_at + 4.hours,
      client_ids: [second.id],
    )

    expect(warnings).to eq([])
  end

  it "warns when only one of the two shifts has a client" do
    employee = create(:employee, :employed)
    create_shift_event(
      employee: employee,
      client: create(:client),
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )
    meeting_end = ends_at + 4.hours
    create_shift_event(
      employee: employee,
      starts_at: ends_at + 5.hours,
      ends_at: ends_at + 9.hours,
    )

    with_client_neighbor = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at,
      ends_at: meeting_end,
      client_ids: [],
    )
    client_beside_meeting = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at + 9.hours,
      ends_at: ends_at + 12.hours,
      client_ids: [create(:client).id],
    )

    expect(with_client_neighbor.map(&:position)).to eq(["previous"])
    expect(client_beside_meeting.map(&:position)).to eq(["previous"])
  end

  it "stays quiet when both shifts have no client" do
    employee = create(:employee, :employed)
    create_shift_event(
      employee: employee,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at,
      ends_at: ends_at + 4.hours,
      client_ids: [],
    )

    expect(warnings).to eq([])
  end

  it "lets the nearest neighbor decide when it is the same client" do
    employee = create(:employee, :employed)
    client = create(:client)
    create_shift_event(
      employee: employee,
      client: create(:client),
      starts_at: ends_at - 10.hours,
      ends_at: ends_at - 1.hour,
    )
    create_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at - 1.hour,
      ends_at: ends_at,
    )

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at,
      ends_at: ends_at + 4.hours,
      client_ids: [client.id],
    )

    expect(warnings).to eq([])
  end

  it "skips natural support shifts and excludes the edited event" do
    employee = create(:employee, :employed)
    client = create(:client)
    starts_at = Time.zone.parse("2026-11-16 09:00")
    existing = create_shift_event(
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
      client_ids: [create(:client).id],
      exclude_event_id: existing.id,
    )

    expect(warnings).to eq([])
  end

  it "returns nothing when gap alerts are disabled" do
    Setting.schedule_gap_alerts_enabled = false
    employee = create(:employee, :employed)
    create_shift_event(
      employee: employee,
      client: create(:client),
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    warnings = described_class.call(
      employee_id: employee.id,
      starts_at: ends_at + 15.minutes,
      ends_at: ends_at + 4.hours,
      client_ids: [create(:client).id],
    )

    expect(warnings).to eq([])
  end
end
