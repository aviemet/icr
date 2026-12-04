# frozen_string_literal: true

require "rails_helper"

RSpec.describe Calendar::Recurring::ExpandOccurrences do
  def event_starting(day, hour: 9)
    create(
      :calendar_event,
      starts_at: Time.zone.local(day.year, day.month, day.day, hour, 0, 0),
      ends_at: Time.zone.local(day.year, day.month, day.day, hour + 8, 0, 0),
    )
  end

  def add_pattern(event, **attributes)
    create(:calendar_recurring_pattern, calendar_event: event, offset: 1, end_date: nil, max_occurrences: nil, **attributes)
    event.reload
  end

  def days_between(event, from, to)
    described_class.call(
      event: event,
      range_start: Time.zone.local(from.year, from.month, from.day).beginning_of_day,
      range_end: Time.zone.local(to.year, to.month, to.day).end_of_day,
    ).map { |occurrence| occurrence.starts_at.to_date }
  end

  it "places a monthly nth-weekday pattern on the nth weekday of each month" do
    event = add_pattern(event_starting(Date.new(2026, 11, 1)), recurring_type: :monthly, day_of_week: 2, week_of_month: 2)

    expect(days_between(event, Date.new(2026, 11, 1), Date.new(2027, 1, 31)))
      .to eq([Date.new(2026, 11, 10), Date.new(2026, 12, 8), Date.new(2027, 1, 12)])
  end

  it "places a monthly last-weekday pattern on the final such weekday" do
    event = add_pattern(event_starting(Date.new(2026, 11, 1)), recurring_type: :monthly, day_of_week: 5, week_of_month: -1)

    expect(days_between(event, Date.new(2026, 11, 1), Date.new(2026, 12, 31)))
      .to eq([Date.new(2026, 11, 27), Date.new(2026, 12, 25)])
  end

  it "skips months that have no fifth occurrence of the weekday" do
    event = add_pattern(event_starting(Date.new(2026, 11, 1)), recurring_type: :monthly, day_of_week: 1, week_of_month: 5)

    expect(days_between(event, Date.new(2026, 11, 1), Date.new(2027, 3, 31)))
      .to eq([Date.new(2026, 11, 30), Date.new(2027, 3, 29)])
  end

  it "steps a monthly nth-weekday pattern by its month interval" do
    event = event_starting(Date.new(2026, 11, 1))
    create(:calendar_recurring_pattern, calendar_event: event, recurring_type: :monthly, day_of_week: 2, week_of_month: 2, offset: 2, end_date: nil)
    event.reload

    expect(days_between(event, Date.new(2026, 11, 1), Date.new(2027, 3, 31)))
      .to eq([Date.new(2026, 11, 10), Date.new(2027, 1, 12), Date.new(2027, 3, 9)])
  end

  it "stops a monthly nth-weekday pattern after max_occurrences" do
    event = event_starting(Date.new(2026, 11, 1))
    create(:calendar_recurring_pattern, calendar_event: event, recurring_type: :monthly, day_of_week: 2, week_of_month: 2, offset: 1, end_date: nil, max_occurrences: 2)
    event.reload

    expect(days_between(event, Date.new(2026, 11, 1), Date.new(2027, 6, 30)).length).to eq(2)
  end

  it "alternates weeks when the weekly interval is two" do
    event = event_starting(Date.new(2026, 11, 16))
    create(:calendar_recurring_pattern, calendar_event: event, recurring_type: :weekly, day_of_week: 1, offset: 2, end_date: nil)
    event.reload

    expect(days_between(event, Date.new(2026, 11, 16), Date.new(2026, 12, 20)))
      .to eq([Date.new(2026, 11, 16), Date.new(2026, 11, 30), Date.new(2026, 12, 14)])
  end

  it "combines several weekday patterns into one series" do
    event = event_starting(Date.new(2026, 11, 16))
    create(:calendar_recurring_pattern, calendar_event: event, recurring_type: :weekly, day_of_week: 1, end_date: nil)
    create(:calendar_recurring_pattern, calendar_event: event, recurring_type: :weekly, day_of_week: 3, end_date: nil)
    event.reload

    expect(days_between(event, Date.new(2026, 11, 16), Date.new(2026, 11, 22)))
      .to eq([Date.new(2026, 11, 16), Date.new(2026, 11, 18)])
  end

  it "ends a daily series on its end_date" do
    event = event_starting(Date.new(2026, 11, 16))
    create(:calendar_recurring_pattern, calendar_event: event, recurring_type: :daily, offset: 1, end_date: Date.new(2026, 11, 18))
    event.reload

    expect(days_between(event, Date.new(2026, 11, 16), Date.new(2026, 11, 30)))
      .to eq([Date.new(2026, 11, 16), Date.new(2026, 11, 17), Date.new(2026, 11, 18)])
  end

  it "ends a yearly series on its end_date" do
    event = event_starting(Date.new(2026, 11, 5))
    create(:calendar_recurring_pattern, calendar_event: event, recurring_type: :yearly, month_of_year: 11, day_of_month: 5, day_of_week: nil, offset: 1, end_date: Date.new(2027, 12, 1))
    event.reload

    expect(days_between(event, Date.new(2026, 1, 1), Date.new(2029, 12, 31)))
      .to eq([Date.new(2026, 11, 5), Date.new(2027, 11, 5)])
  end

  it "keeps the master duration when a reschedule moves only the start" do
    event = add_pattern(event_starting(Date.new(2026, 11, 16)), recurring_type: :weekly, day_of_week: 1)
    create(
      :calendar_event_exception,
      calendar_event: event,
      cancelled: nil,
      rescheduled: Time.zone.local(2026, 11, 23, 9, 0, 0),
      starts_at: Time.zone.local(2026, 11, 23, 10, 0, 0),
      ends_at: nil,
    )
    event.reload

    moved = described_class.call(
      event: event,
      range_start: Time.zone.local(2026, 11, 23).beginning_of_day,
      range_end: Time.zone.local(2026, 11, 23).end_of_day,
    ).sole

    expect(moved.starts_at).to eq(Time.zone.local(2026, 11, 23, 10, 0, 0))
    expect(moved.ends_at).to eq(Time.zone.local(2026, 11, 23, 18, 0, 0))
  end

  it "returns nothing for an event without a time window" do
    event = Calendar::Event.new(starts_at: nil, ends_at: nil)

    expect(described_class.call(event: event, range_start: Time.zone.now, range_end: 1.day.from_now)).to eq([])
  end
end
