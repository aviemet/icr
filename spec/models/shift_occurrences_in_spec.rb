require "rails_helper"

RSpec.describe Shift, "#occurrences_in" do
  let(:employee) { create(:employee) }

  def build_period(start_date, end_date)
    PayPeriod.for_period_dates(start_date, end_date)
  end

  def overnight_shift(starts_at, ends_at)
    create(:shift, employee: employee, calendar_event: create(:calendar_event, starts_at: starts_at, ends_at: ends_at))
  end

  it "clips a shift that starts before the period to the period start" do
    shift = overnight_shift(Time.zone.local(2026, 11, 30, 22), Time.zone.local(2026, 12, 1, 6))
    period = build_period(Date.new(2026, 12, 1), Date.new(2026, 12, 15))

    row = shift.occurrences_in(period).sole

    expect(row.starts_at).to eq(Time.zone.local(2026, 12, 1))
    expect(row.ends_at).to eq(Time.zone.local(2026, 12, 1, 6))
    expect(row.duration_hours).to eq(6.0)
    expect(row.full_starts_at).to eq(Time.zone.local(2026, 11, 30, 22))
    expect(row.full_ends_at).to eq(Time.zone.local(2026, 12, 1, 6))
    expect(row.occurrence_starts_at).to eq(Time.zone.local(2026, 11, 30, 22))
  end

  it "clips a shift that ends after the period to the start of the next day" do
    shift = overnight_shift(Time.zone.local(2026, 11, 30, 22), Time.zone.local(2026, 12, 1, 6))
    period = build_period(Date.new(2026, 11, 16), Date.new(2026, 11, 30))

    row = shift.occurrences_in(period).sole

    expect(row.starts_at).to eq(Time.zone.local(2026, 11, 30, 22))
    expect(row.ends_at).to eq(Time.zone.local(2026, 12, 1))
    expect(row.duration_hours).to eq(2.0)
    expect(row.full_starts_at).to eq(Time.zone.local(2026, 11, 30, 22))
    expect(row.full_ends_at).to eq(Time.zone.local(2026, 12, 1, 6))
  end

  it "splits one shift into pieces that add up to the full shift across adjacent periods" do
    shift = overnight_shift(Time.zone.local(2026, 11, 30, 22), Time.zone.local(2026, 12, 1, 6))
    first = build_period(Date.new(2026, 11, 16), Date.new(2026, 11, 30))
    second = build_period(Date.new(2026, 12, 1), Date.new(2026, 12, 15))

    hours = [first, second].sum { |period| shift.occurrences_in(period).sole.duration_hours }

    expect(hours).to eq(shift.duration_hours)
  end

  it "leaves a shift inside the period untouched" do
    shift = overnight_shift(Time.zone.local(2026, 12, 3, 22), Time.zone.local(2026, 12, 4, 6))
    period = build_period(Date.new(2026, 12, 1), Date.new(2026, 12, 15))

    row = shift.occurrences_in(period).sole

    expect(row.duration_hours).to eq(8.0)
    expect(row.full_starts_at).to eq(row.starts_at)
    expect(row.full_ends_at).to eq(row.ends_at)
  end
end
