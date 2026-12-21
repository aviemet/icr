# frozen_string_literal: true

module Payroll
  class ServiceTypeRules
    def self.for_range(range_start, range_end)
      periods = PayPeriod
        .where.not(finalized_at: nil)
        .where(starts_at: ...range_end)
        .where("ends_at > ?", range_start)
        .to_a
      new(periods)
    end

    def initialize(finalized_periods)
      @snapshots = finalized_periods.filter_map { |period|
        rules = period.service_type_rules
        [period.starts_at..period.ends_at, rules] if rules
      }
    end

    def billable?(occurrence)
      rule = snapshot_rule(occurrence)
      return rule["billable"] == true if rule

      occurrence.service_type&.billable || false
    end

    def name(occurrence)
      rule = snapshot_rule(occurrence)
      return rule["name"] if rule

      occurrence.service_type&.name
    end

    private

    def snapshot_rule(occurrence)
      _range, rules = @snapshots.find { |range, _rules| range.cover?(occurrence.starts_at) }
      rules&.dig(occurrence.service_type_id.to_s)
    end
  end
end
