# frozen_string_literal: true

module Reports
  module Cells
    XLSX_TYPES = {
      "string" => :string,
      "date" => :date,
      "datetime" => :time,
      "number" => :float,
      "hours" => :float,
      "currency" => :float,
      "boolean" => :string,
    }.freeze

    NUMERIC_TYPES = %w[number hours currency].freeze

    module_function

    def xlsx_value(value, type)
      return nil if value.nil?
      return boolean_label(value) if type == "boolean" || value == true || value == false
      return value.in_time_zone if type == "datetime" && value.respond_to?(:in_time_zone)
      return numeric(value) if NUMERIC_TYPES.include?(type)
      return value.to_s if type == "string"

      value
    end

    def csv_value(value, type)
      return nil if value.nil?
      return boolean_label(value) if type == "boolean" || value == true || value == false

      case type
      when "date" then value.respond_to?(:to_date) ? value.to_date.iso8601 : value.to_s
      when "datetime" then value.respond_to?(:in_time_zone) ? value.in_time_zone.strftime("%Y-%m-%d %H:%M") : value.to_s
      when "hours", "currency" then Formatters.hours(numeric(value))
      when "number" then numeric(value)
      else value.to_s
      end
    end

    def numeric(value)
      number = value.respond_to?(:to_d) ? value.to_d : BigDecimal(value.to_s)
      number.frac.zero? ? number.to_i : number.to_f
    end

    def boolean_label(value)
      value ? "Yes" : "No"
    end
  end
end
