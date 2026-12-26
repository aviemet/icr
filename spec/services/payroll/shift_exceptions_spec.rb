# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::ShiftExceptions do
  include_context "with frozen time"

  let(:employee) { create(:employee) }
  let(:service_type) { create(:service_type) }

  def build_shift(starts_at, ends_at, employee: self.employee, validate: true)
    event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
    shift = build(:shift, employee: employee, calendar_event: event, service_type: service_type)
    shift.save!(validate: validate)
    shift
  end

  describe ".call" do
    it "returns zero count and empty reasons when no shifts overlap" do
      shift1 = build_shift(1.day.ago.at_noon, 1.day.ago.at_noon + 8.hours)
      shift2 = build_shift(2.days.ago.at_noon, 2.days.ago.at_noon + 8.hours)
      shifts = [shift1, shift2]

      result = described_class.call(shifts)

      expect(result[:exception_count]).to eq(0)
      expect(result[:reasons_by_shift_id]).to eq({})
    end

    it "returns count and reasons when two shifts for the same employee overlap" do
      base = 1.day.ago.at_noon
      shift1 = build_shift(base, base + 8.hours)
      shift2 = build_shift(base + 4.hours, base + 12.hours, validate: false)
      shifts = [shift1, shift2]

      result = I18n.with_locale(:en) { described_class.call(shifts) }

      expect(result[:exception_count]).to eq(2)
      expect(result[:reasons_by_shift_id].keys).to contain_exactly(shift1.id.to_s, shift2.id.to_s)
      expect(result[:reasons_by_shift_id].values.flatten).to all(include("Overlaps with shift"))
    end

    it "ignores overlapping shifts for different employees" do
      other_employee = create(:employee)
      base = 1.day.ago.at_noon
      shift1 = build_shift(base, base + 8.hours, employee: employee)
      shift2 = build_shift(base + 4.hours, base + 12.hours, employee: other_employee)

      result = described_class.call([shift1, shift2])

      expect(result[:exception_count]).to eq(0)
      expect(result[:reasons_by_shift_id]).to eq({})
    end

    it "reports clock problems on finished client visits" do
      Flipper.enable(:evv_clock)
      client = create(:client)
      base = 3.days.ago.at_noon
      missing, open, review, verified, upcoming = [0, 1, 2, 3, 10].map do |hours|
        starts_at = hours == 10 ? 1.day.from_now : base + (hours * 2).hours
        create_shift_event(employee: employee, client: client, starts_at: starts_at, ends_at: starts_at + 1.hour).shift
      end
      { open => "clocked_in", review => "needs_review", verified => "verified" }.each do |shift, status|
        ClockEntry.create!(
          shift: shift, employee: employee, status: status, clocked_in_at: shift.starts_at,
          clocked_out_at: (shift.ends_at unless status == "clocked_in"),
        )
      end
      shifts = [missing, open, review, verified, upcoming].map(&:reload)

      result = described_class.call(shifts)

      expect(result[:reasons_by_shift_id]).to eq(
        missing.id => [I18n.t("payroll.shift_exceptions.clock_missing")],
        open.id => [I18n.t("payroll.shift_exceptions.clock_open")],
        review.id => [I18n.t("payroll.shift_exceptions.clock_needs_review")],
      )
      expect(result[:exception_count]).to eq(3)
      expect(Evv::ClockRequirement.counts(shifts)).to eq(missing: 1, open: 1, needs_review: 1)
    end

    it "asks for clock records only while the feature is on, and never for team shifts" do
      client = create(:client)
      visit = create_shift_event(employee: employee, client: client, starts_at: 5.hours.ago, ends_at: 4.hours.ago).shift
      meeting = create_shift_event(employee: employee, starts_at: 3.hours.ago, ends_at: 2.hours.ago).shift

      expect(Evv::ClockRequirement.issue_for(visit)).to be_nil

      Flipper.enable(:evv_clock)
      expect(Evv::ClockRequirement.issue_for(visit)).to eq(:missing)
      expect(Evv::ClockRequirement.issue_for(meeting)).to be_nil
    end
  end
end
