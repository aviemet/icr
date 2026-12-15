# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::Hours::Classifier do
  before do
    Setting.overtime_workweek_start = "monday"
    Setting.overtime_weekly_hours = 40
    Setting.overtime_daily_hours = 8
    Setting.overtime_daily_double_time_hours = 12
    Setting.overtime_seventh_day_double_time_hours = 8
    Setting.overtime_personal_attendant_daily_hours = 9
    Setting.overtime_personal_attendant_weekly_hours = 45
  end

  let(:monday) { Date.new(2024, 3, 11) }

  def segment(date, hours, id: date.iso8601, **attrs)
    Payroll::Hours::Segment.new(
      interval_id: id,
      employee_id: "employee",
      date: date,
      hours: hours,
      starts_at: Time.zone.local(date.year, date.month, date.day, 8, 0, 0),
      ihss: attrs.fetch(:ihss, false),
      consuming_client_id: nil,
      client_ids: attrs.fetch(:client_ids, []),
      criteria_exempt: attrs.fetch(:criteria_exempt, false),
      leave_kind: nil,
      service_type: nil,
    )
  end

  def classify(segments, policy: Payroll::Hours::Policy::Standard.new, co_employer: true)
    described_class.call(segments: segments, policy: policy, workweek_start: :monday, co_employer: co_employer)
  end

  def hours_by_rule(labels)
    labels.group_by(&:rule).transform_values { |rows| rows.sum(&:hours) }
  end

  it "tags the daily overtime and daily double time split of one long day" do
    labels = classify([segment(monday, 14)])

    expect(hours_by_rule(labels)).to eq(straight_time: 8.0, daily: 4.0, daily_double_time: 2.0)
    expect(labels.find { |label| label.rule == :daily }.kind).to eq(:ot)
    expect(labels.find { |label| label.rule == :daily_double_time }.kind).to eq(:double_time)
  end

  it "tags hours past the weekly threshold as weekly overtime" do
    labels = classify((0..5).map { |offset| segment(monday + offset, 8) })

    expect(hours_by_rule(labels)).to eq(straight_time: 40.0, weekly: 8.0)
    expect(labels.select { |label| label.rule == :weekly }.map(&:date)).to eq([monday + 5])
  end

  it "tags the seventh consecutive day overtime and double time" do
    labels = classify((0..6).map { |offset| segment(monday + offset, offset == 6 ? 10 : 6) })
    seventh = labels.select { |label| label.date == monday + 6 }

    expect(hours_by_rule(seventh)).to eq(seventh_day: 8.0, seventh_day_double_time: 2.0)
  end

  it "keeps criteria-exempt and external IHSS hours out of the overtime rules" do
    exempt = classify([segment(monday, 12, criteria_exempt: true)])
    external = classify([segment(monday, 12, ihss: true)], co_employer: false)

    expect(hours_by_rule(exempt)).to eq(criteria_exempt: 12.0)
    expect(hours_by_rule(external)).to eq(ihss_external: 12.0)
  end

  it "gives personal attendants daily overtime without double time or seventh-day premiums" do
    policy = Payroll::Hours::Policy::PersonalAttendant.new
    long_day = classify([segment(monday, 14)], policy: policy)
    full_week = classify((0..6).map { |offset| segment(monday + offset, 6) }, policy: policy)

    expect(hours_by_rule(long_day)).to eq(straight_time: 9.0, daily: 5.0)
    expect(long_day.map(&:kind)).not_to include(:double_time)
    expect(full_week.map(&:rule)).not_to include(:seventh_day, :seventh_day_double_time)
  end
end
