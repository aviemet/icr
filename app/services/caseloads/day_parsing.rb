# frozen_string_literal: true

module Caseloads
  module DayParsing
    private

    def parse_day(value)
      case value
      when Date then value
      when Time, ActiveSupport::TimeWithZone then value.to_date
      else Date.parse(value.to_s)
      end
    end
  end
end
