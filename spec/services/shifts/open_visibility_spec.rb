# frozen_string_literal: true

require "rails_helper"

RSpec.describe Shifts::OpenVisibility do
  around do |example|
    travel_to(Time.zone.local(2026, 4, 13, 12, 0, 0)) { example.run }
  end

  def cover(client, starts_at:, ends_at:)
    event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
    create(:event_participant, calendar_event: event, participant: client)
    create(:shift, calendar_event: event)
  end

  def schedule_with_gap(client, gap_start:, gap_end:)
    cover(client, starts_at: Time.zone.local(2026, 4, 13), ends_at: gap_start)
    cover(client, starts_at: gap_end, ends_at: gap_end.beginning_of_day + 1.day)
  end

  let(:client) { create(:client) }
  let(:other_client) { create(:client) }
  let(:admin) { create(:user).tap { |user| user.add_role(:admin) } }
  let(:facilitator_user) { create(:user) }
  let(:facilitator) { create(:employee, person: facilitator_user.person) }
  let(:attendant_user) { create(:user) }
  let(:attendant) { create(:employee, person: attendant_user.person) }

  before do
    create(:clients_manager, client: client, manager: facilitator)
  end

  describe "#can_view?" do
    it "allows admins for any client" do
      expect(described_class.can_view?(admin, client)).to be(true)
      expect(described_class.can_view?(admin, other_client)).to be(true)
    end

    it "allows the current manager for that client" do
      expect(described_class.can_view?(facilitator_user, client)).to be(true)
      expect(described_class.can_view?(facilitator_user, other_client)).to be(false)
    end

    it "denies attendants and clients" do
      client_user = create(:user)
      create(:client, person: client_user.person)

      expect(described_class.can_view?(attendant_user, client)).to be(false)
      expect(described_class.can_view?(client_user, client)).to be(false)
    end
  end

  describe "#future_open_shifts" do
    it "derives upcoming coverage gaps and skips gaps that already ended" do
      cover(client, starts_at: Time.zone.local(2026, 4, 13, 0), ends_at: Time.zone.local(2026, 4, 13, 6))
      cover(client, starts_at: Time.zone.local(2026, 4, 13, 9), ends_at: Time.zone.local(2026, 4, 14, 8))
      cover(client, starts_at: Time.zone.local(2026, 4, 14, 12), ends_at: Time.zone.local(2026, 4, 15))

      gaps = described_class.future_open_shifts_for(admin)

      expect(gaps.map { |gap| [gap.client, gap.starts_at, gap.ends_at] }).to eq([
        [client, Time.zone.local(2026, 4, 14, 8), Time.zone.local(2026, 4, 14, 12)],
      ])
    end

    it "scopes facilitators to managed clients only" do
      schedule_with_gap(client, gap_start: Time.zone.local(2026, 4, 14, 8), gap_end: Time.zone.local(2026, 4, 14, 12))
      schedule_with_gap(other_client, gap_start: Time.zone.local(2026, 4, 14, 8), gap_end: Time.zone.local(2026, 4, 14, 12))

      expect(described_class.future_open_shifts_for(facilitator_user).map(&:client)).to eq([client])
    end

    it "returns none for attendants" do
      schedule_with_gap(client, gap_start: Time.zone.local(2026, 4, 14, 8), gap_end: Time.zone.local(2026, 4, 14, 12))

      expect(described_class.future_open_shifts_for(attendant_user)).to be_empty
    end

    it "limits dashboard gaps to the next 30 days" do
      near_gap_start = Time.zone.local(2026, 4, 20, 8)
      near_gap_end = Time.zone.local(2026, 4, 20, 12)
      far_gap_start = Time.zone.local(2026, 5, 20, 8)
      far_gap_end = Time.zone.local(2026, 5, 20, 12)

      cover(client, starts_at: Time.zone.local(2026, 4, 13), ends_at: near_gap_start)
      cover(client, starts_at: near_gap_end, ends_at: far_gap_start)
      cover(client, starts_at: far_gap_end, ends_at: far_gap_end.beginning_of_day + 1.day)

      gaps = described_class.future_open_shifts_for(admin)

      expect(gaps.map { |gap| [gap.starts_at, gap.ends_at] }).to eq([
        [near_gap_start, near_gap_end],
      ])
      expect(described_class.future_open_count_for_client(admin, client)).to eq(2)
    end

    it "skips clients that do not require 24-hour coverage" do
      client.update!(requires_24_hour_coverage: false)
      schedule_with_gap(client, gap_start: Time.zone.local(2026, 4, 14, 8), gap_end: Time.zone.local(2026, 4, 14, 12))

      expect(described_class.future_open_shifts_for(admin)).to be_empty
    end
  end

  describe "#future_open_count_for_client" do
    it "counts upcoming gaps when the viewer is allowed" do
      cover(client, starts_at: Time.zone.local(2026, 4, 13, 0), ends_at: Time.zone.local(2026, 4, 14, 8))
      cover(client, starts_at: Time.zone.local(2026, 4, 14, 10), ends_at: Time.zone.local(2026, 4, 14, 18))
      cover(client, starts_at: Time.zone.local(2026, 4, 14, 20), ends_at: Time.zone.local(2026, 4, 15))

      expect(described_class.future_open_count_for_client(admin, client)).to eq(2)
      expect(described_class.future_open_count_for_client(facilitator_user, client)).to eq(2)
      expect(described_class.future_open_count_for_client(attendant_user, client)).to eq(0)
    end
  end
end
