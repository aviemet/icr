# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Resources::ServiceNoteDetail do
  def shift_with_clients(clients, starts_at, employee:)
    event = create(:calendar_event, starts_at: starts_at, ends_at: starts_at + 4.hours)
    clients.each { |client| event.clients << client }
    create(:shift, employee: employee, calendar_event: event)
  end

  def records_for(user, extra_filters = {})
    filters = described_class.cast_filters(
      { "date_range" => { "start" => "2024-03-01", "end" => "2024-03-31" } }.merge(extra_filters),
    )
    described_class.records(user, filters)
  end

  it "exports structured note content and marks the report as PHI" do
    admin = create(:user, :admin)
    employee = create(:employee, :employed)
    client = create(:client)
    submitted_shift = shift_with_clients([client], Time.zone.local(2024, 3, 11, 9), employee: employee)
    draft_shift = shift_with_clients([client], Time.zone.local(2024, 3, 12, 9), employee: employee)
    create(
      :shift_note,
      :submitted,
      shift: submitted_shift,
      client: client,
      body: "Provided morning care and medication.",
      client_response: "Alert and comfortable.",
      concern_reported: true,
      follow_up_notes: "Notified facilitator about redness.",
      submitted_at: Time.zone.local(2024, 3, 11, 18),
    )
    create(:shift_note, shift: draft_shift, client: client, body: "Draft observation.")

    rows = records_for(admin)
    submitted_row = rows.find { |row| row.occurrence.shift_id == submitted_shift.id }

    expect(described_class.phi?).to be(true)
    expect(rows.map { |row| row.note.status }).to contain_exactly("submitted", "draft")
    expect(described_class.row_values(submitted_row, %w[services_provided client_response concern_reported follow_up_notes]))
      .to eq(["Provided morning care and medication.", "Alert and comfortable.", true, "Notified facilitator about redness."])
    expect(records_for(admin, "status" => "submitted").map { |row| row.occurrence.shift_id }).to eq([submitted_shift.id])
    expect(records_for(admin, "concern_reported" => "true").map { |row| row.occurrence.shift_id }).to eq([submitted_shift.id])
    expect(records_for(admin, "concern_reported" => "false").map { |row| row.occurrence.shift_id }).to eq([draft_shift.id])
  end

  it "labels a legacy shared note with every covered client and matches a client filter to it" do
    admin = create(:user, :admin)
    employee = create(:employee, :employed)
    first_client = create(:client)
    second_client = create(:client)
    other_client = create(:client)
    shift = shift_with_clients([first_client, second_client], Time.zone.local(2024, 3, 11, 9), employee: employee)
    legacy_note = build(:shift_note, :submitted, shift: shift, client: nil, body: "Shared shift observation.")
    legacy_note.save!(validate: false)

    rows = records_for(admin)
    matched_rows = records_for(admin, "client_id" => second_client.id)
    unmatched_rows = records_for(admin, "client_id" => other_client.id)

    expect(rows.first.client_name).to eq([first_client.name, second_client.name].sort.join(", "))
    expect(matched_rows.map { |row| row.note.id }).to eq([legacy_note.id])
    expect(unmatched_rows).to be_empty
  end

  it "limits an attendant to their own notes" do
    own_employee = create(:employee, :employed)
    other_employee = create(:employee, :employed)
    client = create(:client)
    own_shift = shift_with_clients([client], Time.zone.local(2024, 3, 11, 9), employee: own_employee)
    other_shift = shift_with_clients([client], Time.zone.local(2024, 3, 12, 9), employee: other_employee)
    own_user = create(:user, person: own_employee.person)
    create(:shift_note, :submitted, shift: own_shift, client: client, body: "Own shift narrative.")
    create(:shift_note, :submitted, shift: other_shift, client: client, body: "Other shift narrative.")

    rows = records_for(own_user)

    expect(rows.map { |row| row.note.body }).to eq(["Own shift narrative."])
  end
end
