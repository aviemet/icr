# frozen_string_literal: true

module Payroll
  class SnapshotHours
    def self.call(pay_period, employee_ids: nil)
      new(pay_period, employee_ids: employee_ids).call
    end

    def initialize(pay_period, employee_ids: nil)
      @pay_period = pay_period
      @employee_ids = employee_ids
    end

    def call
      hours = @pay_period.calculated_employee_hours.to_h.each_with_object({}) do |(employee_id, row), hash|
        hash[employee_id.to_s] = deep_symbolize(row)
      end
      return hours if @employee_ids.nil?

      Array(@employee_ids).each_with_object({}) do |employee_id, hash|
        key = employee_id.to_s
        hash[key] = hours[key] if hours[key]
      end
    end

    def self.ready?(pay_period)
      (pay_period.calculated? || pay_period.finalized?) && pay_period.calculated_employee_hours.present?
    end

    private

    def deep_symbolize(value)
      case value
      when Hash
        value.each_with_object({}) do |(key, nested), hash|
          hash[key.to_sym] = deep_symbolize(nested)
        end
      else
        value
      end
    end
  end
end
