# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Resources::OpenShifts do
  around do |example|
    travel_to(Time.zone.local(2026, 4, 13, 12, 0, 0)) { example.run }
  end

  def cover(client, starts_at:, ends_at:)
    event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
    event.event_participants.create!(participant: client)
    create(:shift, calendar_event: event)
  end

  it "lists coverage gaps for the filtered client inside the date range" do
    admin = create(:user, :admin)
    client = create(:client)
    other_client = create(:client)
    [client, other_client].each do |record|
      cover(record, starts_at: Time.zone.local(2026, 4, 13), ends_at: Time.zone.local(2026, 4, 14, 8))
      cover(record, starts_at: Time.zone.local(2026, 4, 14, 12), ends_at: Time.zone.local(2026, 4, 15))
    end

    rows = described_class.records(admin, {
      "date_range" => Date.new(2026, 4, 1)..Date.new(2026, 4, 30),
      "client_id" => client.id,
    })

    expect(rows.map { |gap| [gap.client, gap.starts_at, gap.ends_at] }).to eq([
      [client, Time.zone.local(2026, 4, 14, 8), Time.zone.local(2026, 4, 14, 12)],
    ])
    expect(described_class.columns.fetch("hours")[:extractor].call(rows.first)).to eq(4.0)
  end
end
