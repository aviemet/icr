# frozen_string_literal: true

require "rails_helper"

RSpec.describe Calendar::Recurring::DestroySeries do
  around do |example|
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:semi_monthly]
    example.run
  end

  def build_series(starts_at:, end_date: nil)
    client = create(:client)
    employee = create(:employee)
    shift_category = Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category|
      category.system = true
    }
    record = Calendar::Event.new(
      starts_at: starts_at,
      ends_at: starts_at + 8.hours,
      category_id: shift_category.id,
    )
    record.event_participants.build(participant_id: client.id, participant_type: "Client")
    create(:clients_attendant, client: client, attendant: employee, starts_at: starts_at - 1.day)
    record.build_shift(employee_id: employee.id)
    record.recurring_patterns.build(
      recurring_type: :weekly,
      offset: 1,
      day_of_week: starts_at.wday,
      end_date: end_date,
    )
    record.save!
    record
  end

  it "returns destroy when the series starts in an open period" do
    travel_to Time.zone.local(2026, 12, 3, 12, 0, 0) do
      event = build_series(starts_at: Time.zone.local(2026, 11, 16, 9, 0, 0))

      expect(described_class.call(event)).to eq(:destroy)
      expect(event.reload.recurring_patterns.sole.end_date).to be_nil
    end
  end

  it "truncates at the first open period when the series started in a finalized period" do
    travel_to Time.zone.local(2026, 12, 3, 12, 0, 0) do
      starts_at = Time.zone.local(2026, 11, 16, 9, 0, 0)
      event = build_series(starts_at: starts_at)
      period_start, period_end = Payroll::Period.period_dates(starts_at.to_date)
      PayPeriod.for_period_dates(period_start, period_end).update!(finalized_at: Time.current)

      expect(described_class.call(event)).to eq(:truncated)
      expect(Calendar::Event.exists?(event.id)).to be(true)
      expect(event.reload.recurring_patterns.sole.end_date).to eq(Date.new(2026, 11, 30))
    end
  end

  it "returns locked when every occurrence is inside a finalized period" do
    travel_to Time.zone.local(2026, 12, 3, 12, 0, 0) do
      starts_at = Time.zone.local(2026, 11, 16, 9, 0, 0)
      event = build_series(starts_at: starts_at, end_date: Date.new(2026, 11, 30))
      period_start, period_end = Payroll::Period.period_dates(starts_at.to_date)
      PayPeriod.for_period_dates(period_start, period_end).update!(finalized_at: Time.current)

      expect(described_class.call(event)).to eq(:locked)
      expect(event.reload.recurring_patterns.sole.end_date).to eq(Date.new(2026, 11, 30))
    end
  end
end
