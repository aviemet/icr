# frozen_string_literal: true

require "csv"

module Reports
  module Renderers
    class Csv
      def self.call(headers:, rows:, types: nil, **)
        types ||= Array.new(headers.size, "string")
        content = CSV.generate do |csv|
          csv << headers
          rows.each do |row|
            csv << row.each_with_index.map { |value, index| Cells.csv_value(value, types[index]) }
          end
        end

        {
          content: content,
          content_type: "text/csv; charset=utf-8",
          extension: "csv",
        }
      end
    end
  end
end
