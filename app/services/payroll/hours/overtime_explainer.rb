# frozen_string_literal: true

module Payroll
  module Hours
    class OvertimeExplainer
      POOL_RULES = %i[straight_time daily daily_double_time weekly seventh_day seventh_day_double_time].freeze
      WEEKLY_POOL_RULES = %i[straight_time weekly].freeze
      PREMIUM_RULES = %i[daily daily_double_time weekly seventh_day seventh_day_double_time].freeze
      NO_PREMIUM_HOURS = { ot: 0.0, double_time: 0.0 }.freeze

      def self.call(baseline:, projected:, pay_period:)
        new(baseline: baseline, projected: projected, pay_period: pay_period).call
      end

      def initialize(baseline:, projected:, pay_period:)
        @baseline = baseline
        @projected = projected
        @period = pay_period.starts_at.to_date..pay_period.ends_at.to_date
        @workweek_start = Setting.overtime_workweek_start.to_sym
      end

      def call
        {
          policy: policy.key,
          pay_period_starts_on: @period.begin.iso8601,
          pay_period_ends_on: @period.end.iso8601,
          period_hours_before: period_hours(@baseline),
          period_hours_after: period_hours(@projected),
          counted_hours_before: counted_hours(@baseline),
          counted_hours_after: counted_hours(@projected),
          triggers: triggers,
        }
      end

      private

      def policy
        @projected&.policy || @baseline&.policy || Policy::Standard.new
      end

      def labels_for(analysis)
        analysis&.labels || []
      end

      def period_hours(analysis)
        return 0.0 if analysis.blank?

        (analysis.report.company_hours + analysis.report.ihss_hours).round(2)
      end

      def counted_hours(analysis)
        labels_for(analysis)
          .select { |label| POOL_RULES.include?(label.rule) && @period.cover?(label.date) }
          .sum(&:hours)
          .round(2)
      end

      def triggers
        before = premium_hours(@baseline)
        after = premium_hours(@projected)

        (before.keys | after.keys).filter_map { |key|
          overtime = (after.fetch(key, NO_PREMIUM_HOURS)[:ot] - before.fetch(key, NO_PREMIUM_HOURS)[:ot]).round(2)
          double_time = (
            after.fetch(key, NO_PREMIUM_HOURS)[:double_time] - before.fetch(key, NO_PREMIUM_HOURS)[:double_time]
          ).round(2)
          next if overtime.zero? && double_time.zero?

          trigger_row(key, overtime: overtime, double_time: double_time)
        }.sort_by { |row| [row[:date], row[:rule]] }
      end

      def premium_hours(analysis)
        totals = {}
        labels_for(analysis).each do |label|
          next unless PREMIUM_RULES.include?(label.rule) && @period.cover?(label.date)

          row = (totals[group_key(label)] ||= { ot: 0.0, double_time: 0.0 })
          row[label.kind] += label.hours
        end
        totals
      end

      def group_key(label)
        anchor = label.rule == :weekly ? week_start(label.date) : label.date
        [label.rule, anchor]
      end

      def week_start(date)
        date.beginning_of_week(@workweek_start)
      end

      def trigger_row(key, overtime:, double_time:)
        rule, anchor = key
        {
          rule: rule.to_s,
          date: anchor.iso8601,
          threshold: threshold_for(rule),
          hours_before: scope_hours(@baseline, rule, anchor),
          hours_after: scope_hours(@projected, rule, anchor),
          overtime_hours: overtime,
          double_time_hours: double_time,
        }
      end

      def scope_hours(analysis, rule, anchor)
        labels = labels_for(analysis)
        if rule == :weekly
          labels
            .select { |label| WEEKLY_POOL_RULES.include?(label.rule) && week_start(label.date) == anchor }
            .sum(&:hours).round(2)
        else
          labels
            .select { |label| POOL_RULES.include?(label.rule) && label.date == anchor }
            .sum(&:hours).round(2)
        end
      end

      def threshold_for(rule)
        value = case rule
                when :daily then policy.daily_ot_after
                when :daily_double_time then policy.daily_double_time_after
                when :weekly then policy.weekly_ot_after
                when :seventh_day_double_time then policy.seventh_day_double_time_after
                end
        return if value.nil? || !value.finite?

        value
      end
    end
  end
end
