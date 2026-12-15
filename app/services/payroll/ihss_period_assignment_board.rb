# frozen_string_literal: true

module Payroll
  class IhssPeriodAssignmentBoard
    def self.call(period:, client_id: nil)
      new(period: period, client_id: client_id).call
    end

    def self.worked_hours_by_pair(period)
      new(period: period).worked_hours_by_pair
    end

    def self.apply_weekly(period:, client_id:, weekly_hours:, weeks:)
      new(period: period, client_id: client_id).apply_weekly(weekly_hours: weekly_hours, weeks: weeks)
    end

    def self.remaining_authorized_for(period:, client:)
      board = call(period: period, client_id: client.id)
      board[:remaining_authorized].to_f
    end

    def self.weeks_factor_for(period)
      month = period.starts_at.to_date.beginning_of_month
      (month.end_of_month.day / 7.0).round(2)
    end

    def initialize(period:, client_id: nil)
      @period = period
      @client_id = client_id&.to_s
      @window = Hours::PeriodWindow.for(period)
      @overnight_slugs = Array(Setting.ihss_overnight_service_type_slugs).map(&:to_s).compact_blank.uniq
    end

    def call
      rows = employee_client_pairs
      client_ids = @client_id.present? ? [@client_id] : rows.map { |row| row[:client_id].to_s }.uniq
      assignments = Payroll::IhssPeriodAssignment
        .where(pay_period_id: @period.id)
        .index_by { |row| "#{row.employee_id}:#{row.client_id}" }
      worked = worked_hours_by_pair
      buckets = worked_hours_by_bucket_pair
      ihss = ClientPeriodIhssHours.with_month_usage(pay_period: @period, client_ids: client_ids)
      weeks_factor = self.class.weeks_factor_for(@period)
      period_weeks = period_weeks_factor
      suggestions = suggestions_by_client(client_ids, buckets, ihss)

      assignment_rows = rows.map do |row|
        key = "#{row[:employee_id]}:#{row[:client_id]}"
        assignment = assignments[key]
        bucket = buckets.fetch(key, empty_bucket)
        worked_total = worked.fetch(key, 0.0)
        weekly_hours = period_weeks.positive? ? (worked_total / period_weeks).round(2) : 0.0
        {
          employee_id: row[:employee_id].to_s,
          employee_name: row[:employee_name],
          client_id: row[:client_id].to_s,
          client_slug: row[:client_slug],
          client_name: row[:client_name],
          hours: assignment&.hours.to_f,
          authorized_hours: row[:authorized_hours],
          worked_hours: worked_total,
          worked_overnight_hours: bucket[:overnight],
          worked_day_hours: bucket[:day],
          suggested_hours: suggestions.dig(row[:client_id].to_s, row[:employee_id].to_s).to_f,
          weekly_hours: weekly_hours,
        }
      end

      authorization = authorization_for(client_ids.first, ihss)

      {
        assignment_rows: assignment_rows,
        client_summaries: client_summaries(assignment_rows, ihss),
        month_usage: ihss.month_usage,
        period_hours_by_client: ihss.hours_by_client,
        months: ClientPeriodIhssHours.months_for(@period),
        weeks_factor: weeks_factor,
        period_weeks: period_weeks,
        bucket_mode: bucket_mode,
        overnight_slugs: @overnight_slugs,
        remaining_authorized: authorization[:remaining_authorized],
        max_hours: authorization[:remaining_authorized],
        used_outside_period: authorization[:used_outside],
      }
    end

    def apply_weekly(weekly_hours:, weeks:)
      board = call
      remaining = board[:remaining_authorized].to_f
      factor = weeks.to_f
      desired = board[:assignment_rows].each_with_object({}) do |row, hash|
        weekly = weekly_hours_value(weekly_hours, row[:employee_id])
        scaled = (weekly * factor).round(2)
        hash[row[:employee_id]] = [scaled, row[:worked_hours].to_f].min
      end
      IhssProportionalAllocator.fit_to_budget(desired, remaining)
    end

    def worked_hours_by_pair
      buckets = worked_hours_by_bucket_pair
      buckets.transform_values { |row| (row[:overnight] + row[:day]).round(2) }
    end

    private

    def empty_bucket
      { overnight: 0.0, day: 0.0 }
    end

    def overlapping_shifts
      scope = PayPeriod.shifts_overlapping_period(@period).assigned
      return scope if @client_id.blank?

      shift_ids = scope.joins(calendar_event: :event_participants).where(
        event_participants: { participant_type: "Client", participant_id: @client_id },
      ).distinct.select(:id)
      scope.where(id: shift_ids)
    end

    def bucket_mode
      @overnight_slugs.empty? ? "total" : "overnight_day"
    end

    def period_weeks_factor
      days = ((@period.ends_at.to_date - @period.starts_at.to_date).to_i + 1)
      (days / 7.0).round(2)
    end

    def employee_client_pairs
      shifts = overlapping_shifts
        .includes(:employee, calendar_event: { clients: :person })

      pairs = {}
      shifts.each do |shift|
        next if shift.employee.blank?

        shift.calendar_event&.clients&.each do |client|
          next if @client_id.present? && client.id.to_s != @client_id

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

    def worked_hours_by_bucket_pair
      employee_ids = employee_client_pairs.pluck(:employee_id).uniq
      return {} if employee_ids.empty?

      intervals = WorkIntervalCollectors::ScheduledShifts.new.intervals_for(
        pay_period: @period,
        employee_ids: employee_ids,
      )
      within = Hours::PeriodWindow.for(@period).clip(intervals).within

      within.each_with_object(Hash.new { |hash, key| hash[key] = empty_bucket.dup }) do |interval, hash|
        next if interval.leave?

        clients = interval.client_ids
        next if clients.empty?

        share = interval.duration_hours / clients.size
        bucket_key = overnight_interval?(interval) ? :overnight : :day
        clients.each do |client_id|
          next if @client_id.present? && client_id.to_s != @client_id

          hash["#{interval.employee_id}:#{client_id}"][bucket_key] += share
        end
      end.transform_values do |hours|
        {
          overnight: hours[:overnight].round(2),
          day: hours[:day].round(2),
        }
      end
    end

    def overnight_interval?(interval)
      return false if @overnight_slugs.empty?

      slug = interval.service_type.respond_to?(:slug) ? interval.service_type.slug : nil
      @overnight_slugs.include?(slug.to_s)
    end

    def suggestions_by_client(client_ids, buckets, ihss)
      client_ids.index_with do |client_id|
        attendants = buckets.each_with_object({}) do |(pair_key, hours), hash|
          employee_id, pair_client_id = pair_key.split(":", 2)
          next unless pair_client_id == client_id

          hash[employee_id] = hours
        end
        next {} if attendants.empty?

        IhssProportionalAllocator.call(
          remaining_authorized: authorization_for(client_id, ihss)[:remaining_authorized],
          worked_by_employee: attendants,
          bucket_mode: bucket_mode,
        )
      end
    end

    def authorization_for(client_id, ihss)
      months = ClientPeriodIhssHours.months_for(@period)
      month_key = months.first
      budget = ihss.month_usage.dig(client_id.to_s, month_key) || ihss.month_usage.dig(client_id, month_key)
      period_consumed = ihss.hours_by_client[client_id.to_s].to_f
      used_outside = [budget&.dig(:used).to_f - period_consumed, 0.0].max
      authorized = budget&.dig(:authorized)
      remaining_authorized = if authorized.present? && authorized.to_f.positive?
                               [authorized.to_f - used_outside, 0.0].max.round(2)
                             else
                               0.0
                             end
      {
        used_outside: used_outside.round(2),
        remaining_authorized: remaining_authorized,
      }
    end

    def weekly_hours_value(weekly_hours, employee_id)
      source = weekly_hours.respond_to?(:to_unsafe_h) ? weekly_hours.to_unsafe_h : weekly_hours.to_h
      (source[employee_id] || source[employee_id.to_s] || source[employee_id.to_sym]).to_f
    end

    def client_summaries(assignment_rows, ihss)
      grouped = assignment_rows.group_by { |row| row[:client_id] }

      grouped.map { |client_id, rows|
        first = rows.first
        assigned = rows.sum { |row| row[:hours].to_f }
        worked = rows.sum { |row| row[:worked_hours].to_f }
        authorized = first[:authorized_hours]
        authorization = authorization_for(client_id, ihss)
        room = authorization[:remaining_authorized]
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
