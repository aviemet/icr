# frozen_string_literal: true

module Alerts
  class Collector
    SOURCES = [
      Alerts::Sources::StoredNotifications,
      Alerts::Sources::TwoFactor,
      Alerts::Sources::SchedulingOvertime,
      Alerts::Sources::PendingTimeOff,
      Alerts::Sources::ApprovedTimeOff,
      Alerts::Sources::DueTrainings,
    ].freeze

    def self.for(user)
      return [] if user.nil?

      SOURCES.flat_map { |source| source.call(user) }
    end
  end
end
