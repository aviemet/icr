# frozen_string_literal: true

module Calendar
  module Recurring
    module OccurrenceTime
      module_function

      def parse(value)
        return if value.blank?
        return value if value.acts_like?(:time)

        Time.zone.parse(value.to_s)
      end

      def same_instant?(left, right)
        left.to_i == right.to_i
      end
    end
  end
end
