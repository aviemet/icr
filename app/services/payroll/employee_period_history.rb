# frozen_string_literal: true

module Payroll
  class EmployeePeriodHistory
    def self.timesheets_for(employee, as_of: Time.current)
      Timesheet.where(employee_id: employee.id)
        .joins(:pay_period)
        .where(pay_periods: { starts_at: ..as_of.end_of_day })
        .includes(:pay_period)
        .order("pay_periods.starts_at DESC")
    end

    def self.call(employee, timesheets)
      new(employee, timesheets).call
    end

    def initialize(employee, timesheets)
      @employee = employee
      @timesheets = timesheets
    end

    def call
      @timesheets.map { |timesheet| row_for(timesheet) }
    end

    private

    def row_for(timesheet)
      pay_period = timesheet.pay_period
      {
        id: pay_period.id.to_s,
        slug: pay_period.slug,
        starts_at: pay_period.starts_at.iso8601,
        ends_at: pay_period.ends_at.iso8601,
        run_status: pay_period.run_status,
        finalized_at: pay_period.finalized_at&.iso8601,
        timesheet_approved: timesheet.approved_at.present?,
        hours: ReviewPayload.employee_hours(hours_for(pay_period)),
      }
    end

    def hours_for(pay_period)
      hours = if SnapshotHours.ready?(pay_period)
                SnapshotHours.call(pay_period, employee_ids: [@employee.id])
              else
                EmployeePeriodHours.call(pay_period, [@employee.id])
              end
      hours[@employee.id.to_s] || {}
    end
  end
end
