require "rails_helper"

RSpec.describe "Payroll edits to a shift that crosses two pay periods", type: :request do
  login_admin

  it "reopens both calculated periods when the service type changes from the second one" do
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:semi_monthly]
    first_half = PayPeriod.for_period_dates(Date.new(2024, 3, 1), Date.new(2024, 3, 15))
    second_half = PayPeriod.for_period_dates(Date.new(2024, 3, 16), Date.new(2024, 3, 31))
    event = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 15, 22), ends_at: Time.zone.local(2024, 3, 16, 6))
    shift = create(:shift, employee: create(:employee, :employed), calendar_event: event)
    [first_half, second_half].each { |period| PayPeriod.find(period.id).calculate!(create(:user)) }

    patch service_type_shift_url(shift), params: {
      pay_period_id: second_half.id,
      service_type_id: create(:service_type).id,
      occurrence_starts_at: event.starts_at.iso8601,
    }

    expect(first_half.reload).to be_open
    expect(second_half.reload).to be_open
  end
end
