# frozen_string_literal: true

require "rails_helper"

RSpec.describe ShiftOccurrenceApproval do
  around do |example|
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:weekly]
    Setting.payroll_period_day = "monday"
    example.run
  end

  def create_discrete_shifts(employee:, starts:)
    starts.map do |master_starts|
      event = create(
        :calendar_event,
        starts_at: master_starts,
        ends_at: master_starts + 8.hours,
      )
      create(:shift, employee: employee, calendar_event: event)
    end
  end

  describe "approve one occurrence" do
    it "leaves sibling shifts pending" do
      travel_to Time.zone.local(2024, 3, 20, 12, 0, 0) do
        employee = create(:employee, :employed)
        first_starts = Time.zone.local(2024, 3, 11, 9, 0, 0)
        second_starts = Time.zone.local(2024, 3, 12, 9, 0, 0)
        first_shift, second_shift = create_discrete_shifts(
          employee: employee,
          starts: [first_starts, second_starts],
        )
        pay_period = PayPeriod.for_period_dates(Date.new(2024, 3, 11), Date.new(2024, 3, 17))
        create(:timesheet, pay_period: pay_period, employee: employee)

        described_class.approve!(
          shift: first_shift,
          occurrence_starts_at: first_starts,
        )

        expect(described_class.exists?(shift: first_shift, occurrence_starts_at: first_starts)).to be(true)
        expect(described_class.exists?(shift: second_shift, occurrence_starts_at: second_starts)).to be(false)
      end
    end

    it "unapproves only that slot" do
      travel_to Time.zone.local(2024, 3, 20, 12, 0, 0) do
        employee = create(:employee, :employed)
        first_starts = Time.zone.local(2024, 3, 11, 9, 0, 0)
        second_starts = Time.zone.local(2024, 3, 12, 9, 0, 0)
        first_shift, second_shift = create_discrete_shifts(
          employee: employee,
          starts: [first_starts, second_starts],
        )

        described_class.approve!(shift: first_shift, occurrence_starts_at: first_starts)
        described_class.approve!(shift: second_shift, occurrence_starts_at: second_starts)
        described_class.unapprove!(shift: first_shift, occurrence_starts_at: first_starts)

        expect(described_class.exists?(shift: first_shift, occurrence_starts_at: first_starts)).to be(false)
        expect(described_class.exists?(shift: second_shift, occurrence_starts_at: second_starts)).to be(true)
      end
    end
  end

  describe "PeriodSummary" do
    it "counts pending using sparse occurrence stamps" do
      travel_to Time.zone.local(2024, 3, 20, 12, 0, 0) do
        employee = create(:employee, :employed)
        starts = [
          Time.zone.local(2024, 3, 11, 9, 0, 0),
          Time.zone.local(2024, 3, 12, 9, 0, 0),
          Time.zone.local(2024, 3, 13, 9, 0, 0),
        ]
        shifts = create_discrete_shifts(employee: employee, starts: starts)
        pay_period = PayPeriod.for_period_dates(Date.new(2024, 3, 11), Date.new(2024, 3, 17))
        create(:timesheet, pay_period: pay_period, employee: employee)

        described_class.approve!(
          shift: shifts.first,
          occurrence_starts_at: starts.first,
        )

        counts = Payroll::PeriodSummary.new(pay_period, employee_ids: [employee.id]).show_counts
        expect(counts[:facilitator_pending_shift_count]).to eq(starts.size - 1)
      end
    end
  end

  describe "non-recurring" do
    it "approves and unapproves via the sparse table" do
      employee = create(:employee, :employed)
      event = create(
        :calendar_event,
        starts_at: Time.zone.local(2024, 3, 12, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 12, 17, 0, 0),
      )
      shift = create(:shift, employee: employee, calendar_event: event)

      described_class.approve!(shift: shift, occurrence_starts_at: event.starts_at)
      expect(shift.occurrence_approvals.count).to eq(1)

      described_class.unapprove!(shift: shift, occurrence_starts_at: event.starts_at)
      expect(shift.occurrence_approvals).to be_empty
    end
  end
end
