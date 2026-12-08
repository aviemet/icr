# frozen_string_literal: true

module Payroll
  class EnsurePeriods
    FUTURE_COUNT = 2

    def self.call(reference_date: Date.current)
      new(reference_date: reference_date).call
    end

    def initialize(reference_date: Date.current)
      @reference_date = reference_date
    end

    def call
      windows.map { |period_start, period_end|
        PayPeriod.for_period_dates(period_start, period_end)
      }
    end

    private

    def windows
      current = Period.period_dates(@reference_date)
      rows = [Period.previous_period_dates(@reference_date), current]
      cursor = current

      FUTURE_COUNT.times do
        cursor = Period.next_period_dates(cursor[0])
        rows << cursor
      end

      rows.uniq
    end
  end
end
