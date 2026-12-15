# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::Hours::OvertimeExplainer do
  before do
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:weekly]
    Setting.payroll_period_day = "monday"
    Setting.overtime_workweek_start = "monday"
    Setting.overtime_weekly_hours = 40
    Setting.overtime_daily_hours = 8
    Setting.overtime_daily_double_time_hours = 12
    Setting.overtime_seventh_day_double_time_hours = 8
    Setting.ihss_co_employer = true
  end

  let(:monday) { Date.new(2024, 3, 11) }
  let(:pay_period) { pay_period_for(monday) }
  let(:employee) { create(:employee) }

  def analyses(existing, draft)
    baseline = Payroll::Hours::Engine.analyze(pay_period, [employee.id], collector: stub_collector(existing))
    projected = Payroll::Hours::Engine.analyze(pay_period, [employee.id], collector: stub_collector(existing + [draft]))
    [baseline[employee.id.to_s], projected[employee.id.to_s]]
  end

  def explain(existing, draft)
    baseline, projected = analyses(existing, draft)
    described_class.call(baseline: baseline, projected: projected, pay_period: pay_period)
  end

  def weekdays(count, hours: 8)
    (0...count).map { |offset| work_interval(employee, monday + offset, 9, 9 + hours, id: "existing-#{offset}") }
  end

  it "explains daily overtime with the day's hours before and after" do
    existing = [work_interval(employee, monday, 9, 17, id: "existing")]
    draft = work_interval(employee, monday, 18, 22, id: "draft")

    explanation = explain(existing, draft)

    expect(explanation).to include(
      policy: "standard",
      period_hours_before: 8.0,
      period_hours_after: 12.0,
      counted_hours_before: 8.0,
      counted_hours_after: 12.0,
    )
    expect(explanation[:triggers]).to eq([
      {
        rule: "daily",
        date: monday.iso8601,
        threshold: 8.0,
        hours_before: 8.0,
        hours_after: 12.0,
        overtime_hours: 4.0,
        double_time_hours: 0.0,
      },
    ])
  end

  it "explains weekly overtime with the workweek's regular hours before and after" do
    draft = work_interval(employee, monday + 5, 9, 13, id: "draft")

    explanation = explain(weekdays(5), draft)

    expect(explanation[:period_hours_before]).to eq(40.0)
    expect(explanation[:period_hours_after]).to eq(44.0)
    expect(explanation[:triggers]).to eq([
      {
        rule: "weekly",
        date: monday.iso8601,
        threshold: 40.0,
        hours_before: 40.0,
        hours_after: 44.0,
        overtime_hours: 4.0,
        double_time_hours: 0.0,
      },
    ])
  end

  it "reports the rule that fires even when the draft lands earlier in the week than the overtime" do
    existing = (1..5).map { |offset| work_interval(employee, monday + offset, 9, 17, id: "existing-#{offset}") }
    draft = work_interval(employee, monday, 9, 17, id: "draft")

    explanation = explain(existing, draft)

    expect(explanation[:triggers].map { |row| row.slice(:rule, :hours_before, :hours_after, :overtime_hours) }).to eq([
      { rule: "weekly", hours_before: 40.0, hours_after: 48.0, overtime_hours: 8.0 },
    ])
  end

  it "splits a long draft into daily, double time, and weekly rows that sum to the report totals" do
    draft = work_interval(employee, monday + 5, 6, 20, id: "draft")
    baseline, projected = analyses(weekdays(5), draft)

    explanation = described_class.call(baseline: baseline, projected: projected, pay_period: pay_period)

    expect(explanation[:triggers].pluck(:rule)).to contain_exactly("daily", "daily_double_time", "weekly")
    expect(explanation[:triggers].sum { |row| row[:overtime_hours] })
      .to be_within(0.01).of(projected.report.ot_hours - baseline.report.ot_hours)
    expect(explanation[:triggers].sum { |row| row[:double_time_hours] })
      .to be_within(0.01).of(projected.report.double_time_hours - baseline.report.double_time_hours)
  end

  it "leaves criteria-exempt draft hours out of the counted hours and the triggers" do
    service_type = create(:service_type, name: "Sleep Shift", slug: "sleep-shift")
    create(
      :overtime_exemption,
      name: "Sleep exempt",
      active: true,
      criteria: [{ "service_type" => { "operator" => "equals", "value" => service_type.slug } }],
    )
    existing = [work_interval(employee, monday, 9, 17, id: "existing")]
    draft = work_interval(employee, monday, 17, 23, id: "draft", service_type: service_type)

    explanation = explain(existing, draft)

    expect(explanation[:triggers]).to eq([])
    expect(explanation[:period_hours_after]).to eq(14.0)
    expect(explanation[:counted_hours_after]).to eq(explanation[:counted_hours_before])
  end

  it "reports the personal attendant policy with daily overtime only for a long day" do
    employee.update!(overtime_policy: :personal_attendant)
    Setting.overtime_personal_attendant_daily_hours = 9
    draft = work_interval(employee, monday, 8, 22, id: "draft")

    explanation = described_class.call(
      baseline: nil,
      projected: Payroll::Hours::Engine.analyze(pay_period, [employee.id], collector: stub_collector([draft]))[employee.id.to_s],
      pay_period: pay_period,
    )

    expect(explanation[:policy]).to eq("personal_attendant")
    expect(explanation[:triggers].map { |row| [row[:rule], row[:threshold]] }).to eq([["daily", 9.0]])
  end

  it "counts only company hours toward OT when IHSS co-employer is off" do
    Setting.ihss_co_employer = false
    Setting.ihss_assignment_mode = "shift"
    client = create(:client, ihss_authorized_hours: 40)
    existing = [
      work_interval(employee, monday, 9, 17, id: "ihss", ihss: true, client_ids: [client.id]),
    ]
    draft = work_interval(employee, monday, 17, 20, id: "company")

    explanation = explain(existing, draft)

    expect(explanation[:period_hours_before]).to eq(8.0)
    expect(explanation[:period_hours_after]).to eq(11.0)
    expect(explanation[:counted_hours_before]).to eq(0.0)
    expect(explanation[:counted_hours_after]).to eq(3.0)
    expect(explanation[:triggers]).to eq([])
  end
end
