# frozen_string_literal: true

module Reports
  module Filters
    TYPES = %w[integer boolean date_range pay_period select client employee].freeze
    DATE_RANGE_PRESETS = %w[previous_month current_month last_30_days next_14_days year_to_date].freeze
    PAY_PERIOD_OPTION_LIMIT = 12

    class Invalid < StandardError
      attr_reader :errors

      def initialize(errors)
        @errors = errors
        super(errors.map { |key, message| "#{key.to_s.humanize} #{message}" }.join(", "))
      end
    end

    module_function

    def cast(schema, raw)
      raw = (raw || {}).to_h.stringify_keys
      errors = {}
      values = {}

      schema.each do |key, config|
        key = key.to_s
        value = raw.key?(key) ? raw[key] : config[:default]
        values[key] = cast_value(config, value)
      rescue ArgumentError, TypeError => e
        errors[key] = e.message
      end

      raise Invalid, errors if errors.any?

      values
    end

    def dump(schema, values)
      schema.each_with_object({}) do |(key, config), result|
        key = key.to_s
        result[key] = dump_value(config, values[key])
      end
    end

    def describe(schema, values)
      schema.map do |key, config|
        [config.fetch(:label), describe_value(config, values[key.to_s])]
      end
    end

    def client_schema(schema, overrides = {})
      overrides = (overrides || {}).to_h.stringify_keys
      schema.each_with_object({}) do |(key, config), result|
        source = overrides.key?(key.to_s) ? overrides[key.to_s] : config[:default]
        default = begin
          dump_value(config, cast_value(config, source))
        rescue ArgumentError, TypeError
          nil
        end

        result[key.to_s] = {
          label: config.fetch(:label),
          type: config.fetch(:type).to_s,
          default: default,
          required: required?(config),
          min: config[:min],
          options: client_options(config),
        }.compact
      end
    end

    def resolve_preset(preset, today: Date.current)
      case preset.to_s
      when "previous_month"
        month = today.prev_month
        month.all_month
      when "current_month"
        today.all_month
      when "last_30_days"
        (today - 29.days)..today
      when "next_14_days"
        today..(today + 13.days)
      when "year_to_date"
        today.beginning_of_year..today
      end
    end

    def default_pay_period
      PayPeriod.where.not(finalized_at: nil).recent_first.first ||
        PayPeriod.where(starts_at: ..Time.current).recent_first.first
    end

    def pay_period_label(pay_period)
      "#{Formatters.date(pay_period.starts_at)} - #{Formatters.date(pay_period.ends_at)}"
    end

    def required?(config)
      return true if %w[date_range pay_period].include?(config.fetch(:type).to_s)

      config[:required] == true
    end

    def cast_value(config, value)
      case config.fetch(:type).to_s
      when "integer" then cast_integer(config, value)
      when "boolean" then ActiveModel::Type::Boolean.new.cast(value.presence) || false
      when "date_range" then cast_date_range(value)
      when "pay_period" then cast_pay_period(value)
      when "select" then cast_select(config, value)
      when "client", "employee" then cast_identifier(config, value)
      else raise ArgumentError, "has an unknown filter type"
      end
    end

    def cast_integer(config, value)
      if value.blank?
        raise ArgumentError, "is required" if config[:default].nil?

        value = config[:default]
      end

      integer = Integer(value.to_s, 10)
      raise ArgumentError, "must be at least #{config[:min]}" if config[:min] && integer < config[:min]

      integer
    end

    def cast_date_range(value)
      return value if value.is_a?(Range)

      if value.is_a?(String) || value.is_a?(Symbol)
        preset = resolve_preset(value)
        raise ArgumentError, "needs a start and end date" if preset.nil?

        return preset
      end

      bounds = value.is_a?(Array) ? value : value.to_h.stringify_keys.values_at("start", "end") if value.present?
      start_on, end_on = Array(bounds).map { |bound| bound.present? ? Date.parse(bound.to_s) : nil }
      raise ArgumentError, "needs a start and end date" if start_on.nil? || end_on.nil?
      raise ArgumentError, "must end on or after its start date" if end_on < start_on

      start_on..end_on
    rescue Date::Error
      raise ArgumentError, "has an invalid date"
    end

    def cast_pay_period(value)
      return value if value.is_a?(PayPeriod)

      pay_period = value.present? ? PayPeriod.find_by(slug: value.to_s) : default_pay_period
      raise ArgumentError, "is not a known pay period" if pay_period.nil?

      pay_period
    end

    def cast_select(config, value)
      if value.blank?
        raise ArgumentError, "is required" if required?(config)

        return nil
      end

      value = value.to_s
      raise ArgumentError, "is not a valid option" unless option_pairs(config).any? { |option_value, _| option_value == value }

      value
    end

    def cast_identifier(config, value)
      if value.blank?
        raise ArgumentError, "is required" if required?(config)

        return nil
      end

      value.to_s
    end

    def dump_value(config, value)
      case config.fetch(:type).to_s
      when "date_range"
        value.is_a?(Range) ? { "start" => value.begin.iso8601, "end" => value.end.iso8601 } : nil
      when "pay_period"
        value.is_a?(PayPeriod) ? value.slug : value
      else
        value
      end
    end

    def describe_value(config, value)
      case config.fetch(:type).to_s
      when "boolean" then value ? "Yes" : "No"
      when "date_range" then value.is_a?(Range) ? "#{Formatters.date(value.begin)} - #{Formatters.date(value.end)}" : ""
      when "pay_period" then value.is_a?(PayPeriod) ? pay_period_label(value) : ""
      when "select" then option_pairs(config).to_h[value] || "All"
      when "client" then (value && Client.find_by(id: value)&.name) || "All"
      when "employee" then (value && Employee.find_by(id: value)&.name) || "All"
      else value.to_s
      end
    end

    def option_pairs(config)
      options = config[:options]
      options = options.call if options.respond_to?(:call)
      Array(options).map { |option_value, label| [option_value.to_s, (label || option_value).to_s] }
    end

    def client_options(config)
      case config.fetch(:type).to_s
      when "select"
        option_pairs(config).map { |value, label| { value: value, label: label } }
      when "pay_period"
        PayPeriod.recent_first.limit(PAY_PERIOD_OPTION_LIMIT).map { |pay_period|
          { value: pay_period.slug, label: pay_period_label(pay_period) }
        }
      end
    end
  end
end
