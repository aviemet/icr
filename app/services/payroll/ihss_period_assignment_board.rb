# frozen_string_literal: true

module Payroll
  class IhssPeriodAssignmentBoard
    def self.call(period:)
      new(period: period).call
    end

    def initialize(period:)
      @period = period
      @window = Hours::PeriodWindow.for(period)
    end

    def call
      rows = employee_client_pairs
      client_ids = rows.map { |row| row[:client_id].to_s }.uniq
      assignments = Payroll::IhssPeriodAssignment
        .where(pay_period_id: @period.id)
        .index_by { |row| "#{row.employee_id}:#{row.client_id}" }
      worked = worked_hours_by_pair
      ihss = ClientPeriodIhssHours.with_month_usage(pay_period: @period, client_ids: client_ids)

      {
        assignment_rows: rows.map do |row|
          key = "#{row[:employee_id]}:#{row[:client_id]}"
          assignment = assignments[key]
          {
            employee_id: row[:employee_id].to_s,
            employee_name: row[:employee_name],
            client_id: row[:client_id].to_s,
            client_name: row[:client_name],
            hours: assignment&.hours.to_f,
            authorized_hours: row[:authorized_hours],
            worked_hours: worked.fetch(key, 0.0),
          }
        end,
        month_usage: ihss.month_usage,
        period_hours_by_client: ihss.hours_by_client,
        months: ClientPeriodIhssHours.months_for(@period),
      }
    end

    private

    def employee_client_pairs
      shifts = PayPeriod.shifts_overlapping_period(@period)
        .assigned
        .includes(:employee, calendar_event: { clients: :person })

      pairs = {}
      shifts.each do |shift|
        next if shift.employee.blank?

        shift.calendar_event&.clients&.each do |client|
          key = "#{shift.employee_id}:#{client.id}"
          pairs[key] ||= {
            employee_id: shift.employee_id,
            employee_name: shift.employee.full_name.presence || shift.employee.name || "-",
            client_id: client.id,
            client_name: client.full_name.presence || client.name || "-",
            authorized_hours: client.ihss_authorized_hours&.to_f,
          }
        end
      end

      pairs.values.sort_by { |row| [row[:employee_name].to_s.downcase, row[:client_name].to_s.downcase] }
    end

    def worked_hours_by_pair
      employee_ids = PayPeriod.shifts_overlapping_period(@period).assigned.distinct.pluck(:employee_id)
      return {} if employee_ids.empty?

      intervals = WorkIntervalCollectors::ScheduledShifts.new.intervals_for(
        pay_period: @period,
        employee_ids: employee_ids,
      )
      within = Hours::PeriodWindow.for(@period).clip(intervals).within

      within.each_with_object(Hash.new(0.0)) do |interval, hash|
        clients = interval.client_ids
        next if clients.empty?

        share = interval.duration_hours / clients.size
        clients.each do |client_id|
          hash["#{interval.employee_id}:#{client_id}"] += share
        end
      end.transform_values { |hours| hours.round(2) }
    end
  end
end
