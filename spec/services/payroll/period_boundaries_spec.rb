require "rails_helper"

RSpec.describe Payroll::Period do
  configurations = {
    "weekly" => { payroll_period_type: Setting::PAY_PERIOD_TYPES[:weekly], payroll_period_day: "monday" },
    "bi-weekly" => { payroll_period_type: Setting::PAY_PERIOD_TYPES[:bi_weekly], payroll_period_day: "monday" },
    "semi-monthly" => { payroll_period_type: Setting::PAY_PERIOD_TYPES[:semi_monthly] },
    "monthly on the 1st" => { payroll_period_type: Setting::PAY_PERIOD_TYPES[:monthly], payroll_period_date: "1" },
    "monthly on the 15th" => { payroll_period_type: Setting::PAY_PERIOD_TYPES[:monthly], payroll_period_date: "15" },
    "monthly ending on the last day" => { payroll_period_type: Setting::PAY_PERIOD_TYPES[:monthly], payroll_period_date: "-1" },
  }.freeze

  configurations.each do |label, settings|
    describe "#{label} periods" do
      before { settings.each { |key, value| Setting.public_send("#{key}=", value) } }

      it "contain their reference date and tile without gaps or overlaps" do
        (Date.new(2024, 1, 1)..Date.new(2025, 3, 1)).each do |date|
          start_date, end_date = described_class.period_dates(date)
          next_start, = described_class.next_period_dates(date)
          previous_start, previous_end = described_class.previous_period_dates(date)

          expect(date).to be_between(start_date, end_date), "#{date} fell outside #{start_date}..#{end_date}"
          expect(next_start).to eq(end_date + 1.day), "#{date}: next period starts #{next_start}, expected #{end_date + 1.day}"
          expect(previous_end).to eq(start_date - 1.day), "#{date}: previous period ends #{previous_end}, expected #{start_date - 1.day}"
          expect(previous_start).to be < start_date
        end
      end
    end
  end

  describe "monthly periods starting on the 15th" do
    before do
      Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:monthly]
      Setting.payroll_period_date = "15"
    end

    it "places a date before the 15th in the period that began the previous month" do
      expect(described_class.period_dates(Date.new(2024, 3, 10))).to eq([Date.new(2024, 2, 15), Date.new(2024, 3, 14)])
    end
  end

  describe "monthly periods ending on the last day" do
    before do
      Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:monthly]
      Setting.payroll_period_date = "-1"
    end

    it "starts a new period on the last day of the month" do
      expect(described_class.period_dates(Date.new(2024, 3, 31))).to eq([Date.new(2024, 3, 31), Date.new(2024, 4, 29)])
    end

    it "runs from the prior month end to the second-to-last day for other dates" do
      expect(described_class.period_dates(Date.new(2024, 3, 15))).to eq([Date.new(2024, 2, 29), Date.new(2024, 3, 30)])
    end
  end

  describe ".payroll_due_date with the last day of the following month" do
    it "lands on the following month's final day" do
      Setting.payroll_due_date_rule_type = Setting::PAYROLL_DUE_DATE_RULE_TYPES[:day_of_month]
      Setting.payroll_due_date_day_of_month = "-1"

      expect(described_class.payroll_due_date(Date.new(2024, 1, 31))).to eq(Date.new(2024, 2, 29))
    end
  end

  describe ".approval_window_opens_at" do
    it "opens the day after the period ends and closes on the due date" do
      Setting.payroll_due_date_rule_type = Setting::PAYROLL_DUE_DATE_RULE_TYPES[:days_after_period_end]
      Setting.payroll_due_date_days = 3
      period_end = Date.new(2024, 3, 31)

      expect(described_class.approval_window_opens_at(period_end)).to eq(Date.new(2024, 4, 1))
      expect(described_class.approval_window_closes_at(period_end)).to eq(Date.new(2024, 4, 3))
    end
  end
end
