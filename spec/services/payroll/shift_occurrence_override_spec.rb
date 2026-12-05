# frozen_string_literal: true

require "rails_helper"

RSpec.describe ShiftOccurrenceOverride do
  around do |example|
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:weekly]
    Setting.payroll_period_day = "monday"
    Setting.ihss_assignment_mode = "shift"
    example.run
  end

  def create_discrete_shifts(employee:, starts:, ihss: false)
    starts.map do |master_starts|
      event = create(
        :calendar_event,
        starts_at: master_starts,
        ends_at: master_starts + 8.hours,
      )
      create(:shift, employee: employee, calendar_event: event, ihss: ihss)
    end
  end

  describe "marking IHSS on one shift" do
    it "leaves sibling shifts company hours" do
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

        described_class.set_ihss!(
          shift: first_shift,
          occurrence_starts_at: first_starts,
          ihss: true,
        )

        first_row = pay_period.shift_occurrences([first_shift.reload]).sole
        second_row = pay_period.shift_occurrences([second_shift.reload]).sole

        expect(first_row.ihss).to be(true)
        expect(second_row.ihss).to be(false)
        expect(first_shift.reload.ihss).to be(false)
      end
    end

    it "clears IHSS only for that shift" do
      travel_to Time.zone.local(2024, 3, 20, 12, 0, 0) do
        employee = create(:employee, :employed)
        first_starts = Time.zone.local(2024, 3, 11, 9, 0, 0)
        second_starts = Time.zone.local(2024, 3, 12, 9, 0, 0)
        first_shift, second_shift = create_discrete_shifts(
          employee: employee,
          starts: [first_starts, second_starts],
        )
        pay_period = PayPeriod.for_period_dates(Date.new(2024, 3, 11), Date.new(2024, 3, 17))

        described_class.set_ihss!(shift: first_shift, occurrence_starts_at: first_starts, ihss: true)
        described_class.set_ihss!(shift: second_shift, occurrence_starts_at: second_starts, ihss: true)
        described_class.set_ihss!(shift: first_shift, occurrence_starts_at: first_starts, ihss: false)

        expect(pay_period.shift_occurrences([first_shift.reload]).sole.ihss).to be(false)
        expect(pay_period.shift_occurrences([second_shift.reload]).sole.ihss).to be(true)
      end
    end

    it "feeds hours for only the marked shift" do
      travel_to Time.zone.local(2024, 3, 20, 12, 0, 0) do
        employee = create(:employee, :employed)
        client = create(:client, ihss_authorized_hours: 80)
        first_starts = Time.zone.local(2024, 3, 11, 9, 0, 0)
        second_starts = Time.zone.local(2024, 3, 12, 9, 0, 0)
        first_shift, _second_shift = create_discrete_shifts(
          employee: employee,
          starts: [first_starts, second_starts],
        )
        first_shift.calendar_event.event_participants.create!(participant: client)
        pay_period = PayPeriod.for_period_dates(Date.new(2024, 3, 11), Date.new(2024, 3, 17))
        create(:timesheet, pay_period: pay_period, employee: employee)

        described_class.set_ihss!(
          shift: first_shift,
          occurrence_starts_at: first_starts,
          ihss: true,
        )

        hours = Payroll::EmployeePeriodHours.call(pay_period, [employee.id])
        summary = hours.fetch(employee.id)
        expect(summary[:ihss_hours]).to eq(8.0)
        expect(summary[:company_hours]).to be > 0
      end
    end
  end

  describe "service type on one shift" do
    it "leaves sibling shifts on their own service type" do
      travel_to Time.zone.local(2024, 3, 20, 12, 0, 0) do
        employee = create(:employee, :employed)
        overnight = ServiceType.find_or_create_by!(name: "Overnight") do |row|
          row.color = "#15803D"
          row.billable = true
          row.payable = true
        end
        first_starts = Time.zone.local(2024, 3, 11, 9, 0, 0)
        second_starts = Time.zone.local(2024, 3, 12, 9, 0, 0)
        first_shift, second_shift = create_discrete_shifts(
          employee: employee,
          starts: [first_starts, second_starts],
        )
        master_service_type_id = first_shift.service_type_id
        pay_period = PayPeriod.for_period_dates(Date.new(2024, 3, 11), Date.new(2024, 3, 17))

        described_class.set_service_type!(
          shift: first_shift,
          occurrence_starts_at: first_starts,
          service_type: overnight,
        )

        marked = pay_period.shift_occurrences([first_shift.reload]).sole
        sibling = pay_period.shift_occurrences([second_shift.reload]).sole

        expect(marked.service_type_id).to eq(overnight.id)
        expect(sibling.service_type_id).to eq(master_service_type_id)
        expect(first_shift.reload.service_type_id).to eq(master_service_type_id)
      end
    end
  end

  describe "non-recurring" do
    it "sets and clears IHSS via the sparse table" do
      employee = create(:employee, :employed)
      event = create(
        :calendar_event,
        starts_at: Time.zone.local(2024, 3, 12, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 12, 17, 0, 0),
      )
      shift = create(:shift, employee: employee, calendar_event: event, ihss: false)

      described_class.set_ihss!(shift: shift, occurrence_starts_at: event.starts_at, ihss: true)
      expect(shift.occurrence_overrides.count).to eq(1)
      expect(shift.occurrence_overrides.sole.ihss).to be(true)

      described_class.set_ihss!(shift: shift, occurrence_starts_at: event.starts_at, ihss: false)
      expect(shift.occurrence_overrides.sole.ihss).to be(false)
    end
  end
end
