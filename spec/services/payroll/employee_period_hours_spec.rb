# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::EmployeePeriodHours do
  before do
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:weekly]
    Setting.payroll_period_day = "monday"
    Setting.overtime_weekly_hours = 40
    Setting.overtime_daily_hours = 8
  end

  describe ".call" do
    it "returns empty hash when employee_ids is empty" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))

      result = described_class.call(pay_period, [])

      expect(result).to eq({})
    end

    it "returns regular_hours, ot_hours, and shift_ot_hours for an employee with one same-day shift" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
      event = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0), ends_at: Time.zone.local(2024, 3, 15, 17, 0, 0))
      shift = create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)

      result = described_class.call(pay_period, [employee.id])

      expect(result).to have_key(employee.id.to_s)
      expect(result[employee.id.to_s][:regular_hours]).to eq(8.0)
      expect(result[employee.id.to_s][:ot_hours]).to eq(0.0)
      expect(result[employee.id.to_s][:shift_ot_hours]).to eq(shift.id.to_s => 0.0)
      expect(result[employee.id.to_s][:pto_hours]).to eq(0.0)
      expect(result[employee.id.to_s][:sick_hours]).to eq(0.0)
    end

    it "pays every attendee of a client-less team meeting on a payable, billable, non-coverage service type" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      meeting_type = create(:service_type, name: "Team Meeting", payable: true, billable: true, counts_toward_coverage: false)
      attendees = create_list(:employee, 3)
      events = attendees.map do |employee|
        timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
        event = create(
          :calendar_event,
          starts_at: Time.zone.local(2024, 3, 15, 10, 0, 0),
          ends_at: Time.zone.local(2024, 3, 15, 12, 0, 0),
        )
        create(:shift, employee: employee, timesheet: timesheet, calendar_event: event, service_type: meeting_type)
        Calendar::Event.find(event.id)
      end

      result = described_class.call(pay_period, attendees.map(&:id))
      rows = Calendar::Event.schedule_occurrences_in(
        Calendar::Event.where(id: events.map(&:id)).with_schedule_association_preloads,
        range_start: Time.zone.local(2024, 3, 15).beginning_of_day,
        range_end: Time.zone.local(2024, 3, 15).end_of_day,
      )

      expect(events).to all(be_valid)
      expect(events.flat_map(&:clients)).to be_empty
      expect(result.keys).to match_array(attendees.map { |employee| employee.id.to_s })
      expect(attendees.map { |employee| result[employee.id.to_s][:regular_hours] }).to all(eq(2.0))
      expect(rows.map { |row| Clients::CoverageGaps.coverage_row?(row) }).to all(be(false))
    end

    it "classifies vacation and sick leave separately and excludes them from OT pools" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
      vacation = ServiceType.find_or_create_by!(slug: "vacation") do |service_type|
        service_type.name = "Vacation"
        service_type.system = true
        service_type.billable = false
        service_type.payable = true
        service_type.color = "#B45309"
        service_type.position = 0
      end
      sick = ServiceType.find_or_create_by!(slug: "sick") do |service_type|
        service_type.name = "Sick"
        service_type.system = true
        service_type.billable = false
        service_type.payable = true
        service_type.color = "#BE123C"
        service_type.position = 1
      end
      work_event = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0), ends_at: Time.zone.local(2024, 3, 15, 17, 0, 0))
      create(:shift, employee: employee, timesheet: timesheet, calendar_event: work_event)
      pto_event = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 14, 9, 0, 0), ends_at: Time.zone.local(2024, 3, 14, 17, 0, 0))
      create(:shift, employee: employee, timesheet: timesheet, calendar_event: pto_event, service_type: vacation)
      sick_event = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 13, 9, 0, 0), ends_at: Time.zone.local(2024, 3, 13, 13, 0, 0))
      create(:shift, employee: employee, timesheet: timesheet, calendar_event: sick_event, service_type: sick)

      result = described_class.call(pay_period, [employee.id])[employee.id.to_s]

      expect(result[:regular_hours]).to eq(8.0)
      expect(result[:ot_hours]).to eq(0.0)
      expect(result[:pto_hours]).to eq(8.0)
      expect(result[:sick_hours]).to eq(4.0)
      expect(result[:company_hours]).to eq(8.0)
    end

    it "attributes multi-day leave from hours_per_day instead of wall-clock duration" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
      vacation = ServiceType.find_or_create_by!(slug: "vacation") do |service_type|
        service_type.name = "Vacation"
        service_type.system = true
        service_type.billable = false
        service_type.payable = true
        service_type.color = "#B45309"
        service_type.position = 0
      end
      starts_at = Time.zone.local(2024, 3, 13, 9, 0, 0)
      ends_at = Time.zone.local(2024, 3, 15, 17, 0, 0)
      leave_event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
      leave_shift = create(
        :shift,
        employee: employee,
        timesheet: timesheet,
        calendar_event: leave_event,
        service_type: vacation,
      )
      create(
        :time_off_request,
        employee: employee,
        kind: :pto,
        starts_at: starts_at,
        ends_at: ends_at,
        hours_per_day: 8.0,
        hours: 24.0,
        status: :approved,
        shift: leave_shift,
      )

      result = described_class.call(pay_period, [employee.id])[employee.id.to_s]

      expect(result[:pto_hours]).to eq(24.0)
      expect(result[:regular_hours]).to eq(0.0)
    end

    it "splits overnight shift across two days and applies threshold OT only after daily totals exceed 8" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
      event = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 15, 22, 0, 0), ends_at: Time.zone.local(2024, 3, 16, 6, 0, 0))
      shift = create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)

      result = described_class.call(pay_period, [employee.id])

      expect(result[employee.id.to_s][:regular_hours]).to eq(8.0)
      expect(result[employee.id.to_s][:ot_hours]).to eq(0.0)
      expect(result[employee.id.to_s][:shift_ot_hours][shift.id.to_s]).to eq(0.0)
    end

    it "attributes daily OT on the morning side of an overnight shift that exceeds the daily threshold" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
      event = create(
        :calendar_event,
        starts_at: Time.zone.local(2024, 3, 15, 20, 0, 0),
        ends_at: Time.zone.local(2024, 3, 16, 10, 0, 0),
      )
      shift = create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)

      result = described_class.call(pay_period, [employee.id])

      expect(result[employee.id.to_s][:regular_hours]).to eq(12.0)
      expect(result[employee.id.to_s][:ot_hours]).to eq(2.0)
      expect(result[employee.id.to_s][:shift_ot_hours][shift.id.to_s]).to eq(2.0)
    end

    it "treats an evening shift that ends at midnight as regular when the day stays at 8 hours" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
      event = create(
        :calendar_event,
        starts_at: Time.zone.local(2024, 3, 15, 16, 0, 0),
        ends_at: Time.zone.local(2024, 3, 16, 0, 0, 0),
      )
      shift = create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)

      result = described_class.call(pay_period, [employee.id])

      expect(result[employee.id.to_s][:regular_hours]).to eq(8.0)
      expect(result[employee.id.to_s][:ot_hours]).to eq(0.0)
      expect(result[employee.id.to_s][:shift_ot_hours][shift.id.to_s]).to eq(0.0)
    end

    it "includes shift_ot_hours for the shift when daily threshold is exceeded" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
      event = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0), ends_at: Time.zone.local(2024, 3, 15, 19, 0, 0))
      shift = create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)

      result = described_class.call(pay_period, [employee.id])

      expect(result[employee.id.to_s][:shift_ot_hours][shift.id.to_s]).to eq(2.0)
    end

    it "attributes daily shift OT chronologically after the daily threshold" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
      event1 = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0), ends_at: Time.zone.local(2024, 3, 15, 14, 0, 0))
      event2 = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 15, 14, 0, 0), ends_at: Time.zone.local(2024, 3, 15, 19, 0, 0))
      shift1 = create(:shift, employee: employee, timesheet: timesheet, calendar_event: event1)
      shift2 = create(:shift, employee: employee, timesheet: timesheet, calendar_event: event2)

      result = described_class.call(pay_period, [employee.id])

      expect(result[employee.id.to_s][:shift_ot_hours][shift1.id.to_s]).to eq(0.0)
      expect(result[employee.id.to_s][:shift_ot_hours][shift2.id.to_s]).to eq(2.0)
    end

    it "does not infinite loop when processing shifts" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      timesheet = create(:timesheet, pay_period: pay_period, employee: employee)
      event = create(:calendar_event, starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0), ends_at: Time.zone.local(2024, 3, 15, 17, 0, 0))
      create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)

      result = nil
      expect { result = described_class.call(pay_period, [employee.id]) }.not_to raise_error
      expect(result).to be_a(Hash)
      expect(result[employee.id.to_s]).to include(:regular_hours, :ot_hours, :shift_ot_hours)
    end

    it "can compute hours from a collector without timesheets or shifts" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)

      interval = Payroll::WorkInterval.new(
        employee_id: employee.id,
        starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 15, 18, 0, 0),
        service_type: nil,
      )

      collector = stub_collector([interval])

      result = described_class.call(pay_period, [employee.id], collector: collector)

      expect(result[employee.id.to_s][:regular_hours]).to eq(8.0)
      expect(result[employee.id.to_s][:ot_hours]).to eq(1.0)
      expect(result[employee.id.to_s][:ihss_hours]).to eq(0.0)
      expect(result[employee.id.to_s][:company_hours]).to eq(9.0)
    end

    it "applies weekly OT when a week exceeds the weekly threshold without daily OT" do
      pay_period = pay_period_for(Date.new(2024, 3, 11))
      employee = create(:employee)
      intervals = (0..5).map do |day_offset|
        date = Date.new(2024, 3, 11) + day_offset
        Payroll::WorkInterval.new(
          id: SecureRandom.uuid,
          employee_id: employee.id,
          starts_at: Time.zone.local(date.year, date.month, date.day, 9, 0, 0),
          ends_at: Time.zone.local(date.year, date.month, date.day, 17, 0, 0),
          service_type: nil,
        )
      end

      result = described_class.call(pay_period, [employee.id], collector: stub_collector(intervals))

      expect(result[employee.id.to_s][:regular_hours]).to eq(40.0)
      expect(result[employee.id.to_s][:ot_hours]).to eq(8.0)
    end

    it "attributes weekly shift OT chronologically after the weekly threshold" do
      pay_period = pay_period_for(Date.new(2024, 3, 11))
      employee = create(:employee)
      intervals = (0..6).map do |day_offset|
        date = Date.new(2024, 3, 11) + day_offset
        Payroll::WorkInterval.new(
          id: "day-#{day_offset}",
          employee_id: employee.id,
          starts_at: Time.zone.local(date.year, date.month, date.day, 9, 0, 0),
          ends_at: Time.zone.local(date.year, date.month, date.day, 17, 0, 0),
          service_type: nil,
        )
      end

      result = described_class.call(pay_period, [employee.id], collector: stub_collector(intervals))
      shift_ot = result[employee.id.to_s][:shift_ot_hours]

      expect(result[employee.id.to_s][:ot_hours]).to eq(16.0)
      expect(shift_ot["day-0"]).to eq(0.0)
      expect(shift_ot["day-1"]).to eq(0.0)
      expect(shift_ot["day-2"]).to eq(0.0)
      expect(shift_ot["day-3"]).to eq(0.0)
      expect(shift_ot["day-4"]).to eq(0.0)
      expect(shift_ot["day-5"]).to eq(8.0)
      expect(shift_ot["day-6"]).to eq(8.0)
    end

    it "attributes partial weekly OT on the shift that crosses the weekly threshold" do
      pay_period = pay_period_for(Date.new(2024, 3, 11))
      employee = create(:employee)
      intervals = [
        Payroll::WorkInterval.new(
          id: "mon",
          employee_id: employee.id,
          starts_at: Time.zone.local(2024, 3, 11, 9, 0, 0),
          ends_at: Time.zone.local(2024, 3, 11, 17, 0, 0),
          service_type: nil,
        ),
        Payroll::WorkInterval.new(
          id: "tue",
          employee_id: employee.id,
          starts_at: Time.zone.local(2024, 3, 12, 9, 0, 0),
          ends_at: Time.zone.local(2024, 3, 12, 17, 0, 0),
          service_type: nil,
        ),
        Payroll::WorkInterval.new(
          id: "wed",
          employee_id: employee.id,
          starts_at: Time.zone.local(2024, 3, 13, 9, 0, 0),
          ends_at: Time.zone.local(2024, 3, 13, 17, 0, 0),
          service_type: nil,
        ),
        Payroll::WorkInterval.new(
          id: "thu",
          employee_id: employee.id,
          starts_at: Time.zone.local(2024, 3, 14, 9, 0, 0),
          ends_at: Time.zone.local(2024, 3, 14, 17, 0, 0),
          service_type: nil,
        ),
        Payroll::WorkInterval.new(
          id: "fri",
          employee_id: employee.id,
          starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0),
          ends_at: Time.zone.local(2024, 3, 15, 17, 0, 0),
          service_type: nil,
        ),
        Payroll::WorkInterval.new(
          id: "sat",
          employee_id: employee.id,
          starts_at: Time.zone.local(2024, 3, 16, 9, 0, 0),
          ends_at: Time.zone.local(2024, 3, 16, 13, 0, 0),
          service_type: nil,
        ),
      ]

      result = described_class.call(pay_period, [employee.id], collector: stub_collector(intervals))
      shift_ot = result[employee.id.to_s][:shift_ot_hours]

      expect(result[employee.id.to_s][:ot_hours]).to eq(4.0)
      expect(shift_ot["mon"]).to eq(0.0)
      expect(shift_ot["tue"]).to eq(0.0)
      expect(shift_ot["wed"]).to eq(0.0)
      expect(shift_ot["thu"]).to eq(0.0)
      expect(shift_ot["fri"]).to eq(0.0)
      expect(shift_ot["sat"]).to eq(4.0)
    end

    it "counts daily OT once and does not also count those hours as weekly OT" do
      pay_period = pay_period_for(Date.new(2024, 3, 11))
      employee = create(:employee)
      monday = Payroll::WorkInterval.new(
        id: "mon",
        employee_id: employee.id,
        starts_at: Time.zone.local(2024, 3, 11, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 11, 20, 0, 0),
        service_type: nil,
      )
      rest = (1..4).map do |day_offset|
        date = Date.new(2024, 3, 11) + day_offset
        Payroll::WorkInterval.new(
          id: "day-#{day_offset}",
          employee_id: employee.id,
          starts_at: Time.zone.local(date.year, date.month, date.day, 9, 0, 0),
          ends_at: Time.zone.local(date.year, date.month, date.day, 17, 0, 0),
          service_type: nil,
        )
      end

      result = described_class.call(pay_period, [employee.id], collector: stub_collector([monday, *rest]))
      hours = result[employee.id.to_s]
      shift_ot = hours[:shift_ot_hours]

      expect(hours[:ot_hours]).to eq(3.0)
      expect(hours[:regular_hours]).to eq(40.0)
      expect(shift_ot["mon"]).to eq(3.0)
      expect(shift_ot["day-1"]).to eq(0.0)
      expect(shift_ot["day-2"]).to eq(0.0)
      expect(shift_ot["day-3"]).to eq(0.0)
      expect(shift_ot["day-4"]).to eq(0.0)
    end

    it "attributes daily and weekly OT on the same long day without double-counting hours" do
      pay_period = pay_period_for(Date.new(2024, 3, 11))
      employee = create(:employee)
      intervals = (0..4).map do |day_offset|
        date = Date.new(2024, 3, 11) + day_offset
        Payroll::WorkInterval.new(
          id: "day-#{day_offset}",
          employee_id: employee.id,
          starts_at: Time.zone.local(date.year, date.month, date.day, 9, 0, 0),
          ends_at: Time.zone.local(date.year, date.month, date.day, 17, 0, 0),
          service_type: nil,
        )
      end
      saturday = Payroll::WorkInterval.new(
        id: "sat",
        employee_id: employee.id,
        starts_at: Time.zone.local(2024, 3, 16, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 16, 19, 0, 0),
        service_type: nil,
      )

      result = described_class.call(pay_period, [employee.id], collector: stub_collector([*intervals, saturday]))
      hours = result[employee.id.to_s]

      expect(hours[:ot_hours]).to eq(10.0)
      expect(hours[:regular_hours]).to eq(40.0)
      expect(hours[:shift_ot_hours]["sat"]).to eq(10.0)
      expect(hours[:shift_ot_hours].values.sum).to eq(10.0)
    end

    it "excludes active overtime exemption matches from OT through the engine" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      service_type = create(:service_type, name: "Sleep Shift", slug: "sleep-shift")
      create(
        :overtime_exemption,
        name: "Sleep exempt",
        active: true,
        criteria: [{ "service_type" => { "operator" => "equals", "value" => service_type.slug } }],
      )
      interval = Payroll::WorkInterval.new(
        id: SecureRandom.uuid,
        employee_id: employee.id,
        starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 15, 21, 0, 0),
        service_type: service_type,
      )

      result = described_class.call(pay_period, [employee.id], collector: stub_collector([interval]))

      expect(result[employee.id.to_s][:ot_hours]).to eq(0.0)
      expect(result[employee.id.to_s][:regular_hours]).to eq(12.0)
      expect(result[employee.id.to_s][:company_hours]).to eq(12.0)
    end

    it "ignores inactive overtime exemptions" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      service_type = create(:service_type, name: "Sleep Shift", slug: "sleep-shift")
      create(
        :overtime_exemption,
        name: "Sleep inactive",
        active: false,
        criteria: [{ "service_type" => { "operator" => "equals", "value" => service_type.slug } }],
      )
      interval = Payroll::WorkInterval.new(
        id: SecureRandom.uuid,
        employee_id: employee.id,
        starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0),
        ends_at: Time.zone.local(2024, 3, 15, 19, 0, 0),
        service_type: service_type,
      )

      result = described_class.call(pay_period, [employee.id], collector: stub_collector([interval]))

      expect(result[employee.id.to_s][:ot_hours]).to eq(2.0)
    end

    it "isolates hours for multiple employees in one call" do
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      first = create(:employee)
      second = create(:employee)
      intervals = [
        Payroll::WorkInterval.new(
          id: SecureRandom.uuid,
          employee_id: first.id,
          starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0),
          ends_at: Time.zone.local(2024, 3, 15, 19, 0, 0),
          service_type: nil,
        ),
        Payroll::WorkInterval.new(
          id: SecureRandom.uuid,
          employee_id: second.id,
          starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0),
          ends_at: Time.zone.local(2024, 3, 15, 17, 0, 0),
          service_type: nil,
        ),
      ]

      result = described_class.call(pay_period, [first.id, second.id], collector: stub_collector(intervals))

      expect(result[first.id.to_s][:ot_hours]).to eq(2.0)
      expect(result[second.id.to_s][:ot_hours]).to eq(0.0)
    end

    it "honors non-default daily and weekly thresholds" do
      Setting.overtime_daily_hours = 10
      Setting.overtime_weekly_hours = 45
      pay_period = pay_period_for(Date.new(2024, 3, 15))
      employee = create(:employee)
      interval = Payroll::WorkInterval.new(
        id: SecureRandom.uuid,
        employee_id: employee.id,
        starts_at: Time.zone.local(2024, 3, 15, 8, 0, 0),
        ends_at: Time.zone.local(2024, 3, 15, 20, 0, 0),
        service_type: nil,
      )

      result = described_class.call(pay_period, [employee.id], collector: stub_collector([interval]))

      expect(result[employee.id.to_s][:regular_hours]).to eq(10.0)
      expect(result[employee.id.to_s][:ot_hours]).to eq(2.0)
    end

    context "with IHSS classification and co-employer settings" do
      let(:ihss_client) { create(:client, ihss_authorized_hours: 300) }

      before do
        Setting.ihss_assignment_mode = "shift"
      end

      it "returns 0 agency OT when co-employer is off and company hours stay under thresholds" do
        Setting.ihss_co_employer = false
        pay_period = pay_period_for(Date.new(2024, 3, 11))
        employee = create(:employee)
        intervals = [
          work_interval(employee, Date.new(2024, 3, 11), 9, 17, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 12), 9, 17, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 13), 9, 17, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 14), 9, 15, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 15), 9, 14, ihss: false),
        ]

        result = described_class.call(pay_period, [employee.id], collector: stub_collector(intervals))
        hours = result[employee.id.to_s]

        expect(hours[:ihss_hours]).to eq(30.0)
        expect(hours[:company_hours]).to eq(5.0)
        expect(hours[:ot_hours]).to eq(0.0)
        expect(hours[:regular_hours]).to eq(5.0)
      end

      it "calculates daily OT from company hours only when co-employer is off" do
        Setting.ihss_co_employer = false
        pay_period = pay_period_for(Date.new(2024, 3, 15))
        employee = create(:employee)
        intervals = [
          work_interval(employee, Date.new(2024, 3, 15), 6, 12, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 15), 12, 22, ihss: false),
        ]

        result = described_class.call(pay_period, [employee.id], collector: stub_collector(intervals))
        hours = result[employee.id.to_s]

        expect(hours[:ihss_hours]).to eq(6.0)
        expect(hours[:company_hours]).to eq(10.0)
        expect(hours[:ot_hours]).to eq(2.0)
        expect(hours[:regular_hours]).to eq(8.0)
      end

      it "returns 0 agency OT for IHSS-only hours over the daily threshold when co-employer is off" do
        Setting.ihss_co_employer = false
        pay_period = pay_period_for(Date.new(2024, 3, 15))
        employee = create(:employee)
        intervals = [work_interval(employee, Date.new(2024, 3, 15), 8, 18, ihss: true, client_ids: [ihss_client.id])]

        result = described_class.call(pay_period, [employee.id], collector: stub_collector(intervals))
        hours = result[employee.id.to_s]

        expect(hours[:ihss_hours]).to eq(10.0)
        expect(hours[:company_hours]).to eq(0.0)
        expect(hours[:ot_hours]).to eq(0.0)
        expect(hours[:regular_hours]).to eq(0.0)
      end

      it "counts all hours toward weekly OT when co-employer is on" do
        Setting.ihss_co_employer = true
        pay_period = pay_period_for(Date.new(2024, 3, 11))
        employee = create(:employee)
        intervals = [
          work_interval(employee, Date.new(2024, 3, 11), 9, 16, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 12), 9, 16, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 13), 9, 16, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 14), 9, 16, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 15), 9, 16, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 16), 9, 17, ihss: false),
          work_interval(employee, Date.new(2024, 3, 17), 9, 11, ihss: false),
        ]

        result = described_class.call(pay_period, [employee.id], collector: stub_collector(intervals))
        hours = result[employee.id.to_s]

        expect(hours[:ihss_hours]).to eq(35.0)
        expect(hours[:company_hours]).to eq(10.0)
        expect(hours[:ot_hours]).to eq(5.0)
        expect(hours[:regular_hours]).to eq(40.0)
      end

      it "ignores IHSS hours for weekly OT when co-employer is off with the same mix" do
        Setting.ihss_co_employer = false
        pay_period = pay_period_for(Date.new(2024, 3, 11))
        employee = create(:employee)
        intervals = [
          work_interval(employee, Date.new(2024, 3, 11), 9, 16, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 12), 9, 16, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 13), 9, 16, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 14), 9, 16, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 15), 9, 16, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 16), 9, 17, ihss: false),
          work_interval(employee, Date.new(2024, 3, 17), 9, 11, ihss: false),
        ]

        result = described_class.call(pay_period, [employee.id], collector: stub_collector(intervals))
        hours = result[employee.id.to_s]

        expect(hours[:ihss_hours]).to eq(35.0)
        expect(hours[:company_hours]).to eq(10.0)
        expect(hours[:ot_hours]).to eq(0.0)
        expect(hours[:regular_hours]).to eq(10.0)
      end

      it "includes IHSS hours in daily OT when co-employer is on" do
        Setting.ihss_co_employer = true
        pay_period = pay_period_for(Date.new(2024, 3, 15))
        employee = create(:employee)
        intervals = [
          work_interval(employee, Date.new(2024, 3, 15), 6, 12, ihss: true, client_ids: [ihss_client.id]),
          work_interval(employee, Date.new(2024, 3, 15), 12, 18, ihss: false),
        ]

        result = described_class.call(pay_period, [employee.id], collector: stub_collector(intervals))
        hours = result[employee.id.to_s]

        expect(hours[:ihss_hours]).to eq(6.0)
        expect(hours[:company_hours]).to eq(6.0)
        expect(hours[:ot_hours]).to eq(4.0)
        expect(hours[:regular_hours]).to eq(8.0)
      end

      it "keeps classification totals when an exempt interval is removed from OT" do
        Setting.ihss_co_employer = true
        pay_period = pay_period_for(Date.new(2024, 3, 15))
        employee = create(:employee)
        service_type = create(:service_type, name: "Sleep Shift", slug: "sleep-shift")
        create(
          :overtime_exemption,
          name: "Sleep with IHSS",
          active: true,
          criteria: [{ "service_type" => { "operator" => "equals", "value" => service_type.slug } }],
        )
        intervals = [
          Payroll::WorkInterval.new(
            id: SecureRandom.uuid,
            employee_id: employee.id,
            starts_at: Time.zone.local(2024, 3, 15, 9, 0, 0),
            ends_at: Time.zone.local(2024, 3, 15, 21, 0, 0),
            service_type: service_type,
            ihss: true,
            client_ids: [ihss_client.id],
          ),
        ]

        result = described_class.call(pay_period, [employee.id], collector: stub_collector(intervals))
        hours = result[employee.id.to_s]

        expect(hours[:ihss_hours]).to eq(12.0)
        expect(hours[:company_hours]).to eq(0.0)
        expect(hours[:ot_hours]).to eq(0.0)
      end
    end

    it "counts discrete shift occurrences that fall in the pay period" do
      Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:semi_monthly]
      pay_period = PayPeriod.for_period_dates(Date.new(2026, 11, 16), Date.new(2026, 11, 30))
      employee = create(:employee)
      [Date.new(2026, 11, 16), Date.new(2026, 11, 23), Date.new(2026, 11, 30)].each do |day|
        event = create(
          :calendar_event,
          starts_at: Time.zone.local(day.year, day.month, day.day, 9, 0, 0),
          ends_at: Time.zone.local(day.year, day.month, day.day, 17, 0, 0),
        )
        create(:shift, employee:, calendar_event: event)
      end

      result = described_class.call(pay_period, [employee.id])

      expect(result[employee.id.to_s][:regular_hours]).to eq(24.0)
      expect(result[employee.id.to_s][:company_hours]).to eq(24.0)
      expect(result[employee.id.to_s][:ot_hours]).to eq(0.0)
    end
  end

end
