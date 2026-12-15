# frozen_string_literal: true

require "csv"

module Payroll
  class HoursExport
    HEADERS = [
      "employee_number",
      "employee_name",
      "period_starts_on",
      "period_ends_on",
      "regular_hours",
      "overtime_hours",
      "double_time_hours",
      "pto_hours",
      "sick_hours",
      "holiday_hours",
      "total_hours",
      "approved_at",
      "timesheet_id",
    ].freeze

    def self.call(pay_period, user: nil)
      new(pay_period, user: user).call
    end

    def initialize(pay_period, user: nil)
      @pay_period = pay_period
      @user = user
    end

    def hours_by_employee_id(employee_ids)
      if SnapshotHours.ready?(@pay_period)
        SnapshotHours.call(@pay_period, employee_ids: employee_ids)
      else
        EmployeePeriodHours.call(@pay_period, employee_ids)
      end
    end

    def call
      employee_scope = @user.present? ? Pundit.policy_scope!(@user, Employee) : Employee.all
      employee_ids = employee_scope.order(:created_at).pluck(:id)
      hours_by_employee = hours_by_employee_id(employee_ids)
      timesheets = Timesheet
        .where(pay_period_id: @pay_period.id, employee_id: employee_ids)
        .where.not(approved_at: nil)
        .includes(:employee)
        .index_by(&:employee_id)
      period_starts_on = @pay_period.starts_at.to_date.iso8601
      period_ends_on = @pay_period.ends_at.to_date.iso8601

      CSV.generate(headers: true) do |csv|
        csv << HEADERS
        employee_ids.each do |employee_id|
          timesheet = timesheets[employee_id]
          next if timesheet.blank? || timesheet.approved_at.blank?

          employee = timesheet.employee
          hours = hours_by_employee[employee_id.to_s] || {}
          regular_hours = hours[:regular_hours].to_f
          overtime_hours = hours[:ot_hours].to_f
          double_time_hours = hours[:double_time_hours].to_f
          pto_hours = hours[:pto_hours].to_f
          sick_hours = hours[:sick_hours].to_f
          holiday_hours = hours[:holiday_hours].to_f

          csv << [
            employee.number,
            employee.full_name.presence || employee.name,
            period_starts_on,
            period_ends_on,
            Formatters.hours(regular_hours),
            Formatters.hours(overtime_hours),
            Formatters.hours(double_time_hours),
            Formatters.hours(pto_hours),
            Formatters.hours(sick_hours),
            Formatters.hours(holiday_hours),
            Formatters.hours(
              regular_hours + overtime_hours + double_time_hours + pto_hours + sick_hours + holiday_hours,
            ),
            timesheet.approved_at.iso8601,
            timesheet.id.to_s,
          ]
        end
      end
    end
  end
end
