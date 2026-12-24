# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Resources::ServiceNoteStatus do
  def shift_with_clients(clients, starts_at, employee:, service_type: nil)
    event = create(:calendar_event, starts_at: starts_at, ends_at: starts_at + 4.hours)
    clients.each { |client| event.clients << client }
    attributes = { employee: employee, calendar_event: event }
    attributes[:service_type] = service_type if service_type
    create(:shift, **attributes)
  end

  def records_for(user, extra_filters = {})
    filters = described_class.cast_filters(
      { "date_range" => { "start" => "2024-03-01", "end" => "2024-03-31" } }.merge(extra_filters),
    )
    described_class.records(user, filters)
  end

  it "reports missing, draft, and submitted rows per covered client" do
    admin = create(:user, :admin)
    employee = create(:employee, :employed)
    first_client = create(:client)
    second_client = create(:client)
    missing_shift = shift_with_clients([first_client], Time.zone.local(2024, 3, 11, 9), employee: employee)
    draft_shift = shift_with_clients([first_client], Time.zone.local(2024, 3, 12, 9), employee: employee)
    shared_shift = shift_with_clients([first_client, second_client], Time.zone.local(2024, 3, 13, 9), employee: employee)
    team_shift = shift_with_clients([], Time.zone.local(2024, 3, 14, 9), employee: employee)
    create(:shift_note, shift: draft_shift, client: first_client)
    create(:shift_note, :submitted, shift: shared_shift, client: first_client)
    create(:shift_note, :submitted, shift: team_shift, client: nil)

    rows = records_for(admin)

    expect(rows.map { |row| [row.occurrence.shift_id, row.client&.id, row.note_status] }).to contain_exactly(
      [missing_shift.id, first_client.id, "missing"],
      [draft_shift.id, first_client.id, "draft"],
      [shared_shift.id, first_client.id, "submitted"],
      [shared_shift.id, second_client.id, "missing"],
      [team_shift.id, nil, "submitted"],
    )
  end

  it "flags late submissions and applies late, status, and required-notes filters" do
    admin = create(:user, :admin)
    employee = create(:employee, :employed)
    client = create(:client)
    required_type = create(:service_type, requires_notes: true, allows_shift_notes: true)
    plain_type = create(:service_type, requires_notes: false)
    late_shift = shift_with_clients([client], Time.zone.local(2024, 3, 11, 9), employee: employee, service_type: required_type)
    on_time_shift = shift_with_clients([client], Time.zone.local(2024, 3, 12, 9), employee: employee, service_type: required_type)
    plain_shift = shift_with_clients([client], Time.zone.local(2024, 3, 13, 9), employee: employee, service_type: plain_type)
    create(:shift_note, :submitted, shift: late_shift, client: client, submitted_at: Time.zone.local(2024, 3, 15, 9))
    create(:shift_note, :submitted, shift: on_time_shift, client: client, submitted_at: Time.zone.local(2024, 3, 12, 18))
    create(:shift_note, shift: plain_shift, client: client)

    late_rows = records_for(admin, "late_only" => true)
    required_rows = records_for(admin, "requires_notes" => "true")
    plain_rows = records_for(admin, "requires_notes" => "false")
    draft_rows = records_for(admin, "status" => "draft")

    expect(late_rows.map { |row| row.occurrence.shift_id }).to eq([late_shift.id])
    expect(described_class.row_values(late_rows.first, %w[submitted_late requires_notes])).to eq([true, true])
    expect(required_rows.map { |row| row.occurrence.shift_id }).to contain_exactly(late_shift.id, on_time_shift.id)
    expect(plain_rows.map { |row| row.occurrence.shift_id }).to eq([plain_shift.id])
    expect(draft_rows.map { |row| row.occurrence.shift_id }).to eq([plain_shift.id])
  end

  it "limits an attendant to their own shifts" do
    own_employee = create(:employee, :employed)
    other_employee = create(:employee, :employed)
    client = create(:client)
    own_shift = shift_with_clients([client], Time.zone.local(2024, 3, 11, 9), employee: own_employee)
    other_shift = shift_with_clients([client], Time.zone.local(2024, 3, 12, 9), employee: other_employee)
    own_user = create(:user, person: own_employee.person)
    create(:shift_note, :submitted, shift: own_shift, client: client)
    create(:shift_note, :submitted, shift: other_shift, client: client)

    rows = records_for(own_user)

    expect(described_class.runnable_by?(own_user)).to be(true)
    expect(rows.map { |row| row.occurrence.shift_id }).to eq([own_shift.id])
  end
end
