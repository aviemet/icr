# frozen_string_literal: true

module Payroll
  class ClientPeriodIhssHours
    Result = Data.define(:hours_by_client, :month_usage)

    def self.call(pay_period:, client_ids:)
      new(pay_period: pay_period, client_ids: client_ids).call.hours_by_client
    end

    def self.with_month_usage(pay_period:, client_ids:, ledger: nil)
      new(pay_period: pay_period, client_ids: client_ids, ledger: ledger).call
    end

    def self.months_for(pay_period)
      window = Hours::PeriodWindow.for(pay_period)
      IhssLedger.months_between(window.starts_at, window.ends_at)
    end

    def initialize(pay_period:, client_ids:, ledger: nil)
      @pay_period = pay_period
      @client_ids = Array(client_ids).map(&:to_s).uniq
      @ledger = ledger
    end

    def call
      window = Hours::PeriodWindow.for(@pay_period)
      ledger = @ledger || IhssLedger.call(client_ids: @client_ids, range_start: window.starts_at, range_end: window.ends_at)
      within = ledger.client_hours_within(window.starts_at, window.ends_at)

      Result.new(
        hours_by_client: @client_ids.index_with { |client_id| within[client_id].round(2) },
        month_usage: ledger.month_usage_for(@client_ids, self.class.months_for(@pay_period)),
      )
    end
  end
end
