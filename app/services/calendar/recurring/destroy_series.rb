# frozen_string_literal: true

module Calendar
  module Recurring
    class DestroySeries
      def self.call(event)
        new(event).call
      end

      def initialize(event)
        @event = event
      end

      def call
        return :destroy if @event.recurring_patterns.empty?
        return :destroy if @event.shift.blank?

        boundary = first_mutable_boundary
        return :locked if boundary.nil?
        return :destroy if boundary <= @event.starts_at

        TruncateSeriesBefore.call(@event, occurrence_starts_at: boundary)
        :truncated
      end

      private

      def first_mutable_boundary
        cursor = @event.starts_at.to_date
        horizon = cursor + 4.years

        96.times do
          return nil if cursor > horizon

          period_start, period_end = Payroll::Period.period_dates(cursor)
          return nil if period_start.blank? || period_end.blank?

          unless period_finalized?(period_start)
            boundary = period_start.in_time_zone.beginning_of_day
            return @event.starts_at if boundary <= @event.starts_at
            return nil unless series_reaches?(boundary)

            return boundary
          end

          cursor = period_end + 1.day
        end

        nil
      end

      def period_finalized?(period_start_date)
        period = PayPeriod.where(starts_at: period_start_date.in_time_zone.beginning_of_day.all_day).first
        period&.finalized? || false
      end

      def series_reaches?(boundary)
        @event.occurrences_in(boundary, boundary + 2.years).any?
      end
    end
  end
end
