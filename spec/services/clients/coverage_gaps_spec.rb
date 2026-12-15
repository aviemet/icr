# frozen_string_literal: true

require "rails_helper"

RSpec.describe Clients::CoverageGaps do
  describe "shared coverage gap fixtures" do
    let(:service_type_data) { Data.define(:counts_toward_coverage) }
    let(:shift_data) { Data.define(:service_type) }
    let(:category_data) { Data.define(:counts_toward_coverage) }
    let(:row_data) { Data.define(:starts_at, :ends_at, :all_day, :shift, :category) }

    def fixture_time(value)
      value && Time.iso8601(value)
    end

    def fixture_row(row)
      shift = row["shift"] && shift_data.new(
        service_type: service_type_data.new(counts_toward_coverage: row.dig("shift", "service_type", "counts_toward_coverage")),
      )
      category = row["category"] && category_data.new(counts_toward_coverage: row.dig("category", "counts_toward_coverage"))

      row_data.new(
        starts_at: fixture_time(row["starts_at"]),
        ends_at: fixture_time(row["ends_at"]),
        all_day: row["all_day"],
        shift: shift,
        category: category,
      )
    end

    JSON.parse(Rails.root.join("app/frontend/tests/fixtures/coverageGaps.json").read).each do |fixture|
      it fixture["name"] do
        gaps = described_class.derive(
          rows: fixture["rows"].map { |row| fixture_row(row) },
          range_start: fixture_time(fixture.dig("range", "starts_at")),
          range_end: fixture_time(fixture.dig("range", "ends_at")),
          now: fixture_time(fixture["now"]),
          zone: ActiveSupport::TimeZone[fixture["timezone"]],
          requires_24_hour_coverage: fixture.dig("client", "requires_24_hour_coverage"),
          scheduled_through: fixture_time(fixture.dig("client", "coverage_scheduled_through")),
        )

        expected = fixture["expected"].map { |gap| [fixture_time(gap["starts_at"]), fixture_time(gap["ends_at"])] }
        expect(gaps.map { |starts_at, ends_at| [starts_at.to_i, ends_at.to_i] })
          .to eq(expected.map { |starts_at, ends_at| [starts_at.to_i, ends_at.to_i] })
      end
    end
  end

  describe "against persisted schedules" do
    let(:client) { create(:client) }
    let(:employee) { create(:employee, :employed) }
    let(:coverage_type) { ServiceType.find_by(slug: "regular") || create(:service_type, :system) }

    before do
      create(:clients_attendant, client: client, attendant: employee, starts_at: 1.month.ago)
    end

    def shift_event(starts_at:, ends_at:, service_type: coverage_type)
      event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
      create(:event_participant, calendar_event: event, participant: client)
      create(:shift, calendar_event: event, employee: employee, service_type: service_type)
      event
    end

    def category_event(starts_at:, ends_at:, category_name:)
      category = Category.type("Calendar::Event").find_by!(name: category_name)
      event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at, name: category_name, category_id: category.id)
      create(:event_participant, calendar_event: event, participant: client)
      event
    end

    it "computes scheduled_through from coverage shifts and coverage category events" do
      travel_to Time.zone.local(2026, 11, 16, 10, 0, 0) do
        shift_event(starts_at: Time.zone.local(2026, 11, 17, 8), ends_at: Time.zone.local(2026, 11, 17, 16))
        category_event(starts_at: Time.zone.local(2026, 11, 18, 9), ends_at: Time.zone.local(2026, 11, 18, 15), category_name: "Day Program")
        category_event(starts_at: Time.zone.local(2026, 11, 19, 9), ends_at: Time.zone.local(2026, 11, 19, 15), category_name: "Other")
        holiday = create(:service_type, counts_toward_coverage: false)
        shift_event(starts_at: Time.zone.local(2026, 11, 20, 8), ends_at: Time.zone.local(2026, 11, 20, 16), service_type: holiday)

        expect(described_class.scheduled_through(client)).to eq(Time.zone.local(2026, 11, 18, 15))
      end
    end

    it "returns day-bounded gaps between persisted coverage inside the window" do
      travel_to Time.zone.local(2026, 11, 16, 10, 0, 0) do
        shift_event(starts_at: Time.zone.local(2026, 11, 16, 0), ends_at: Time.zone.local(2026, 11, 16, 9))
        category_event(starts_at: Time.zone.local(2026, 11, 16, 9), ends_at: Time.zone.local(2026, 11, 16, 15), category_name: "Day Program")
        shift_event(starts_at: Time.zone.local(2026, 11, 16, 18), ends_at: Time.zone.local(2026, 11, 17, 6))

        gaps = described_class.call(
          clients: [client],
          range_start: Time.zone.local(2026, 11, 15),
          range_end: Time.zone.local(2026, 11, 22),
        )

        expect(gaps.map { |gap| [gap.client, gap.starts_at, gap.ends_at] }).to eq([
          [client, Time.zone.local(2026, 11, 16, 15), Time.zone.local(2026, 11, 16, 18)],
        ])
      end
    end

    it "skips clients that do not require 24-hour coverage" do
      travel_to Time.zone.local(2026, 11, 16, 10, 0, 0) do
        client.update!(requires_24_hour_coverage: false)
        shift_event(starts_at: Time.zone.local(2026, 11, 16, 0), ends_at: Time.zone.local(2026, 11, 16, 9))
        shift_event(starts_at: Time.zone.local(2026, 11, 16, 18), ends_at: Time.zone.local(2026, 11, 17, 0))

        gaps = described_class.call(
          clients: [client],
          range_start: Time.zone.local(2026, 11, 16),
          range_end: Time.zone.local(2026, 11, 17),
        )

        expect(gaps).to eq([])
      end
    end

    it "returns the same batched gaps as per-client for_client for a shared schedule" do
      travel_to Time.zone.local(2026, 11, 16, 10, 0, 0) do
        other_client = create(:client)
        other_employee = create(:employee, :employed)
        create(:clients_attendant, client: other_client, attendant: other_employee, starts_at: 1.month.ago)

        shift_event(starts_at: Time.zone.local(2026, 11, 16, 0), ends_at: Time.zone.local(2026, 11, 16, 9))
        category_event(starts_at: Time.zone.local(2026, 11, 16, 9), ends_at: Time.zone.local(2026, 11, 16, 15), category_name: "Day Program")
        shift_event(starts_at: Time.zone.local(2026, 11, 16, 18), ends_at: Time.zone.local(2026, 11, 17, 6))

        other_event = create(
          :calendar_event,
          starts_at: Time.zone.local(2026, 11, 16, 0),
          ends_at: Time.zone.local(2026, 11, 16, 12),
        )
        create(:event_participant, calendar_event: other_event, participant: other_client)
        create(:shift, calendar_event: other_event, employee: other_employee, service_type: coverage_type)
        later_event = create(
          :calendar_event,
          starts_at: Time.zone.local(2026, 11, 16, 14),
          ends_at: Time.zone.local(2026, 11, 17, 0),
        )
        create(:event_participant, calendar_event: later_event, participant: other_client)
        create(:shift, calendar_event: later_event, employee: other_employee, service_type: coverage_type)

        range_start = Time.zone.local(2026, 11, 15)
        range_end = Time.zone.local(2026, 11, 22)
        clients = [client, other_client]
        batched = described_class.call(clients: clients, range_start: range_start, range_end: range_end)
        per_client = clients.flat_map do |record|
          described_class.for_client(record, range_start: range_start, range_end: range_end)
        end

        expect(batched.map { |gap| [gap.client.id, gap.starts_at, gap.ends_at] })
          .to eq(per_client.map { |gap| [gap.client.id, gap.starts_at, gap.ends_at] })
        expect(described_class.coverage_for(clients).map(&:coverage_scheduled_through))
          .to eq(clients.map { |record| described_class.scheduled_through(record)&.iso8601 })
      end
    end
  end
end
