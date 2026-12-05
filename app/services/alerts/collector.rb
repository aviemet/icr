# frozen_string_literal: true

module Alerts
  class Collector
    SOURCES = [
      Alerts::Sources::TwoFactor,
      Alerts::Sources::SchedulingOvertime,
    ].freeze

    def self.for(user)
      return [] if user.nil?

      SOURCES.flat_map { |source| source.call(user) }
    end
  end
end
