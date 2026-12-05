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
      assignment_rows = rows.map do |row|
        key = "#{row[:employee_id]}:#{row[:client_id]}"
        assignment = assignments[key]
        {
          employee_id: row[:employee_id].to_s,
          employee_name: row[:employee_name],
          client_id: row[:client_id].to_s,
          client_slug: row[:client_slug],
          client_name: row[:client_name],
          hours: assignment&.hours.to_f,
          authorized_hours: row[:authorized_hours],
          worked_hours: worked.fetch(key, 0.0),
        }
      end

      {
        assignment_rows: assignment_rows,
        client_summaries: client_summaries(assignment_rows, ihss),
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
            client_slug: client.slug,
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

    def client_summaries(assignment_rows, ihss)
      months = ClientPeriodIhssHours.months_for(@period)
      month_key = months.first
      grouped = assignment_rows.group_by { |row| row[:client_id] }

      grouped.map { |client_id, rows|
        first = rows.first
        assigned = rows.sum { |row| row[:hours].to_f }
        worked = rows.sum { |row| row[:worked_hours].to_f }
        authorized = first[:authorized_hours]
        budget = ihss.month_usage.dig(client_id, month_key)
        period_consumed = ihss.hours_by_client[client_id].to_f
        used_outside = [budget&.dig(:used).to_f - period_consumed, 0.0].max
        room = if authorized.present? && authorized.to_f.positive?
                 [authorized.to_f - used_outside, 0.0].max
               else
                 0.0
               end
        remaining = [room - assigned, 0.0].max.round(2)
        can_edit = authorized.present? && authorized.to_f.positive?

        {
          client_id: client_id,
          client_slug: first[:client_slug],
          client_name: first[:client_name],
          attendant_count: rows.size,
          worked_hours: worked.round(2),
          assigned_hours: assigned.round(2),
          authorized_hours: authorized,
          remaining_hours: remaining,
          can_edit: can_edit,
          over_authorized: can_edit && assigned > room,
        }
      }.sort_by { |row| row[:client_name].to_s.downcase }
    end
  end
end
