# frozen_string_literal: true

module Payroll
  class IhssProportionalAllocator
    def self.fit_to_budget(hours_by_employee, remaining_authorized)
      new(
        remaining_authorized: remaining_authorized,
        worked_by_employee: hours_by_employee,
        bucket_mode: "total",
      ).fit_to_budget
    end

    def self.call(remaining_authorized:, worked_by_employee:, bucket_mode: "total")
      new(
        remaining_authorized: remaining_authorized,
        worked_by_employee: worked_by_employee,
        bucket_mode: bucket_mode,
      ).call
    end

    def initialize(remaining_authorized:, worked_by_employee:, bucket_mode:)
      @remaining = [remaining_authorized.to_f, 0.0].max
      @worked = normalize(worked_by_employee)
      @bucket_mode = bucket_mode.to_s
    end

    def call
      return zero_result if @remaining <= 0 || @worked.empty?

      if @bucket_mode == "overnight_day"
        allocate_overnight_day
      else
        allocate_total
      end
    end

    def fit_to_budget
      totals = @worked.transform_values { |hours| hours[:overnight] + hours[:day] }
      total = totals.values.sum
      return totals.transform_values { |hours| hours.round(2) } if total <= @remaining

      spread(totals, @remaining)
    end

    private

    def normalize(worked_by_employee)
      worked_by_employee.each_with_object({}) do |(employee_id, hours), hash|
        overnight = hours.is_a?(Hash) ? hours[:overnight].to_f : 0.0
        day = if hours.is_a?(Hash)
                hours.fetch(:day, hours[:total]).to_f
              else
                hours.to_f
              end
        overnight = 0.0 if overnight.negative?
        day = 0.0 if day.negative?
        next if overnight <= 0 && day <= 0

        hash[employee_id.to_s] = { overnight: overnight, day: day }
      end
    end

    def zero_result
      @worked.keys.index_with { 0.0 }
    end

    def allocate_total
      totals = @worked.transform_values { |hours| hours[:overnight] + hours[:day] }
      spread(totals, @remaining)
    end

    def allocate_overnight_day
      overnight_worked = @worked.transform_values { |hours| hours[:overnight] }
      day_worked = @worked.transform_values { |hours| hours[:day] }
      overnight_pool = [overnight_worked.values.sum, @remaining].min
      overnight_assigned = spread(overnight_worked, overnight_pool)
      day_pool = [@remaining - overnight_assigned.values.sum, 0.0].max
      day_assigned = spread(day_worked, day_pool)

      @worked.keys.index_with do |employee_id|
        total = overnight_assigned.fetch(employee_id, 0.0) + day_assigned.fetch(employee_id, 0.0)
        worked_cap = @worked[employee_id][:overnight] + @worked[employee_id][:day]
        [total, worked_cap].min.round(2)
      end
    end

    def spread(worked_hours, pool)
      total_worked = worked_hours.values.sum
      result = worked_hours.keys.index_with { 0.0 }
      return result if pool <= 0 || total_worked <= 0

      assigned = 0.0
      ordered = worked_hours.sort_by { |employee_id, _hours| employee_id }
      ordered.each_with_index do |(employee_id, hours), index|
        share = if index == ordered.size - 1
                  [pool - assigned, hours].min
                else
                  [((hours / total_worked) * pool), hours].min
                end
        share = share.round(2)
        result[employee_id] = share
        assigned += share
      end

      if assigned > pool
        overflow = (assigned - pool).round(2)
        donor_id = ordered.reverse.find { |employee_id, _hours| result[employee_id].positive? }&.first
        result[donor_id] = [result[donor_id] - overflow, 0.0].max.round(2) if donor_id
      end

      result
    end
  end
end
