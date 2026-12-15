# frozen_string_literal: true

require "rails_helper"

RSpec.describe Dashboard::Stats do
  around do |example|
    travel_to(Time.zone.local(2026, 4, 13, 12, 0, 0)) { example.run }
  end

  before do
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:weekly]
    Setting.payroll_period_day = "monday"
  end

  let(:admin) { create(:user).tap { |u| u.add_role(:admin) } }

  describe "#payload" do
    it "returns zeros and empty collections when user is nil" do
      payload = described_class.new(nil).payload

      expect(payload.active_client_count).to eq(0)
      expect(payload.my_upcoming_shifts).to eq([])
      expect(payload.activity_items).to eq([])
      expect(payload.staffing_visible).to be(false)
    end

    it "returns policy-scoped counts and payloads for an admin" do
      create(:client, active_at: 1.month.ago, inactive_at: nil)
      create(:client, active_at: 1.year.ago, inactive_at: 1.week.ago)

      create(:employee)
      employed = create(:employee, :employed)

      period_start, period_end = Payroll::Period.period_dates
      period_starts_at = period_start.in_time_zone.beginning_of_day
      period_ends_at = period_end.in_time_zone.end_of_day
      PayPeriod.find_by(starts_at: period_starts_at, ends_at: period_ends_at) ||
        PayPeriod.create!(starts_at: period_starts_at, ends_at: period_ends_at)

      week_event = create(:calendar_event,
        starts_at: Time.zone.local(2026, 4, 15, 9, 0, 0),
        ends_at: Time.zone.local(2026, 4, 15, 17, 0, 0),)
      create(:shift, employee: employed, calendar_event: week_event)

      payload = described_class.new(admin).payload

      expect(payload.active_client_count).to eq(1)
      expect(payload.inactive_client_count).to eq(1)
      expect(payload.active_team_count).to eq(1)
      expect(payload.hiring_pipeline_count).to eq(1)
      expect(payload.staffing_visible).to be(true)
      expect(payload.week_tracked_hours).to be_within(0.01).of(8.0)
      expect(payload.pending_timesheet_count).to eq(1)
      expect(payload.activity_items.map(&:kind)).to include("client", "employee")
      expect(payload.pending_terminations).to eq([])
    end

    it "counts assigned shift hours that fall in the current week" do
      employed = create(:employee, :employed)
      week_event = create(:calendar_event,
        starts_at: Time.zone.local(2026, 4, 13, 9, 0, 0),
        ends_at: Time.zone.local(2026, 4, 13, 17, 0, 0),)
      create(:shift, employee: employed, calendar_event: week_event)

      payload = described_class.new(admin).payload

      expect(payload.week_tracked_hours).to be_within(0.01).of(8.0)
    end

    it "clips assigned shift hours that cross the week boundary" do
      employed = create(:employee, :employed)
      week_end = Time.zone.local(2026, 4, 13, 12, 0, 0).end_of_week
      week_event = create(:calendar_event,
        starts_at: week_end - 2.hours,
        ends_at: week_end + 3.hours,)
      create(:shift, employee: employed, calendar_event: week_event)

      payload = described_class.new(admin).payload

      expect(payload.week_tracked_hours).to be_within(0.01).of(2.0)
    end

    it "includes pending terminations for an admin" do
      pending = create(:employee, :employed)
      pending.update!(inactive_at: 2.days.from_now, termination_reason: "Leaving")

      payload = described_class.new(admin).payload

      expect(payload.pending_terminations.map(&:id)).to eq([pending.id])
      expect(payload.pending_terminations.first.slug).to eq(pending.slug)
    end

    it "lists upcoming coverage gaps for an admin" do
      client = create(:client)
      today = Time.zone.today.in_time_zone
      [[today, today + 1.day + 8.hours], [today + 1.day + 12.hours, today + 2.days]].each do |starts_at, ends_at|
        event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
        create(:event_participant, calendar_event: event, participant: client)
        create(:shift, calendar_event: event)
      end

      payload = described_class.new(admin).payload

      expect(payload.open_shift_count).to eq(1)
      expect(payload.open_shifts.map { |item| [item.client_slug, item.starts_at, item.ends_at] }).to eq([
        [client.slug, (today + 1.day + 8.hours).iso8601, (today + 1.day + 12.hours).iso8601],
      ])
    end

    it "returns empty open shifts and staffing_visible false for attendants" do
      client = create(:client)
      attendant_user = create(:user)
      attendant = create(:employee, :employed, person: attendant_user.person)
      create(:clients_attendant, client: client, attendant: attendant)
      assigned = create(:calendar_event, starts_at: 2.days.from_now, ends_at: 2.days.from_now + 2.hours)
      create(:event_participant, calendar_event: assigned, participant: client)
      create(:shift, employee: attendant, calendar_event: assigned)

      payload = described_class.new(attendant_user).payload

      expect(payload.staffing_visible).to be(false)
      expect(payload.open_shift_count).to eq(0)
      expect(payload.open_shifts).to eq([])
      expect(payload.my_upcoming_shifts.length).to eq(1)
      expect(payload.my_upcoming_shifts.first.client_slug).to eq(client.slug)
    end
  end
end
