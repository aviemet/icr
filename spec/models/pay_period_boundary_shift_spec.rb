require "rails_helper"

RSpec.describe PayPeriod, type: :model do
  describe "a shift that crosses two pay periods" do
    before do
      Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:semi_monthly]
    end

    let(:user) { create(:user) }
    let(:employee) { create(:employee, :employed) }
    let!(:first_half) { described_class.for_period_dates(Date.new(2024, 3, 1), Date.new(2024, 3, 15)) }
    let!(:second_half) { described_class.for_period_dates(Date.new(2024, 3, 16), Date.new(2024, 3, 31)) }
    let!(:shift) do
      event = create(
        :calendar_event,
        starts_at: Time.zone.local(2024, 3, 15, 22),
        ends_at: Time.zone.local(2024, 3, 16, 6),
      )
      create(:shift, employee: employee, calendar_event: event)
    end

    def calculate_both!
      [first_half, second_half].each { |period| described_class.find(period.id).calculate!(user) }
    end

    it "stays on the period it starts in when either period syncs" do
      [second_half, first_half, second_half].each do |period|
        described_class.find(period.id).sync_shifts!

        expect(shift.reload.timesheet.pay_period).to eq(first_half)
      end
    end

    it "gives the employee a timesheet in both periods" do
      second_half.sync_shifts!

      expect(first_half.timesheets.pluck(:employee_id)).to eq([employee.id])
      expect(second_half.timesheets.pluck(:employee_id)).to eq([employee.id])
    end

    it "keeps both periods calculated when either one syncs again" do
      calculate_both!

      described_class.find(first_half.id).sync_shifts!
      described_class.find(second_half.id).sync_shifts!

      expect(first_half.reload).to be_calculated
      expect(second_half.reload).to be_calculated
    end

    it "reopens both calculated periods when a crossing shift is added" do
      calculate_both!

      event = create(
        :calendar_event,
        starts_at: Time.zone.local(2024, 3, 15, 23),
        ends_at: Time.zone.local(2024, 3, 16, 7),
      )
      create(:shift, employee: create(:employee, :employed), calendar_event: event)

      expect(first_half.reload).to be_open
      expect(second_half.reload).to be_open
    end

    it "reopens both calculated periods when the shift is shortened to end in the first" do
      calculate_both!

      shift.calendar_event.reload.update!(ends_at: Time.zone.local(2024, 3, 15, 23))

      expect(first_half.reload).to be_open
      expect(second_half.reload).to be_open
    end

    it "flags an overlap in the second period from either summary path" do
      overlapping = create(
        :calendar_event,
        starts_at: Time.zone.local(2024, 3, 16, 9),
        ends_at: Time.zone.local(2024, 3, 16, 12),
      )
      create(:shift, employee: employee, calendar_event: overlapping)
      overlapping.update_columns(starts_at: Time.zone.local(2024, 3, 16, 5)) # rubocop:disable Rails/SkipsModelValidations

      period = described_class.find(second_half.id)

      expect(Payroll::PeriodSummary.call(period)[:flagged_count]).to eq(1)
      expect(Payroll::PeriodContext.for(period).live_summary[:flagged_count]).to eq(1)
    end

    it "stays on a finalized period when the next period syncs" do
      period = described_class.find(first_half.id)
      period.calculate!(user)
      period.finalize!(user)

      described_class.find(second_half.id).sync_shifts!

      expect(shift.reload.timesheet.pay_period).to eq(first_half)
    end
  end
end
