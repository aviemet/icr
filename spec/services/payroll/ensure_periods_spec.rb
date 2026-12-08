# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::EnsurePeriods do
  it "creates previous, current, and two future periods idempotently" do
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:semi_monthly]

    travel_to Time.zone.local(2024, 3, 20, 12, 0, 0) do
      expect { described_class.call }.to change(PayPeriod, :count).by(4)

      starts = PayPeriod.order(:starts_at).pluck(:starts_at).map(&:to_date)
      expect(starts).to eq([
        Date.new(2024, 3, 1),
        Date.new(2024, 3, 16),
        Date.new(2024, 4, 1),
        Date.new(2024, 4, 16),
      ])

      expect { described_class.call }.not_to change(PayPeriod, :count)

      current = PayPeriod.find_by!(starts_at: Date.new(2024, 3, 16).in_time_zone.beginning_of_day)
      expect(current).to be_open
      expect(current.period_type).to eq("semi_monthly")
    end
  end
end
