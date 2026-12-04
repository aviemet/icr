# frozen_string_literal: true

module Reports
  module Reportable
    CATEGORIES = %w[payroll ihss people clients incidents audit].freeze

    def category
      raise NotImplementedError, "#{name} must define .category"
    end

    def phi?
      false
    end

    def authorized?(_user)
      true
    end

    def tabular?
      false
    end

    def filters
      {}
    end

    def filter_keys
      filters.keys.map(&:to_s)
    end

    def cast_filters(raw)
      Filters.cast(filters, raw)
    end

    def dump_filters(values)
      Filters.dump(filters, values)
    end

    def describe_filters(values)
      Filters.describe(filters, values)
    end

    def permitted_filter_params
      filters.map do |key, config|
        config.fetch(:type).to_s == "date_range" ? { key.to_s => %w[start end] } : key.to_s
      end
    end
  end
end
