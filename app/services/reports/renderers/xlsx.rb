# frozen_string_literal: true

require "caxlsx"

module Reports
  module Renderers
    class Xlsx
      TOTAL_LABEL = "Total"

      def self.call(headers:, rows:, types: nil, totals: nil, about: nil)
        new(headers: headers, rows: rows, types: types, totals: totals, about: about).call
      end

      def initialize(headers:, rows:, types:, totals:, about:)
        @headers = headers
        @rows = rows
        @types = types || Array.new(headers.size, "string")
        @totals = totals || Array.new(headers.size, false)
        @about = about
      end

      def call
        package = Axlsx::Package.new
        workbook = package.workbook
        build_styles(workbook.styles)
        add_report_sheet(workbook)
        add_about_sheet(workbook) if @about.present?

        {
          content: package.to_stream.read,
          content_type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          extension: "xlsx",
        }
      end

      def self.total_values(rows, totals)
        return [] unless totals.any? && rows.any?

        totals.each_with_index.map do |total, index|
          next nil unless total

          rows.sum { |row| row[index].to_d }
        end
      end

      private

      def build_styles(styles)
        border = { style: :thin, color: "C9D1DC" }
        @header_style = styles.add_style(b: true, bg_color: "EEF2F7", border: border.merge(edges: [:bottom]))
        @cell_styles = {
          "date" => styles.add_style(format_code: "yyyy-mm-dd"),
          "datetime" => styles.add_style(format_code: "yyyy-mm-dd hh:mm"),
          "hours" => styles.add_style(format_code: "0.00"),
          "currency" => styles.add_style(format_code: "$#,##0.00"),
        }
        @total_styles = {
          "hours" => styles.add_style(b: true, format_code: "0.00", border: border.merge(edges: [:top])),
          "currency" => styles.add_style(b: true, format_code: "$#,##0.00", border: border.merge(edges: [:top])),
        }
        @total_default_style = styles.add_style(b: true, border: border.merge(edges: [:top]))
        @label_style = styles.add_style(b: true)
      end

      def add_report_sheet(workbook)
        workbook.add_worksheet(name: "Report") do |sheet|
          sheet.add_row(@headers, style: @header_style, types: Array.new(@headers.size, :string))
          row_styles = @types.map { |type| @cell_styles[type] }
          row_types = @types.map { |type| Cells::XLSX_TYPES.fetch(type, :string) }
          @rows.each do |row|
            values = row.each_with_index.map { |value, index| Cells.xlsx_value(value, @types[index]) }
            sheet.add_row(values, style: row_styles, types: row_types)
          end
          add_totals_row(sheet)
          freeze_header(sheet)
          sheet.auto_filter = "A1:#{Axlsx.cell_r(@headers.size - 1, @rows.size)}" if @headers.any?
        end
      end

      def add_totals_row(sheet)
        sums = self.class.total_values(@rows, @totals)
        return if sums.empty?

        values = sums.map { |sum| sum.nil? ? nil : Cells.numeric(sum) }
        values[0] ||= TOTAL_LABEL
        styles = @types.map { |type| @total_styles.fetch(type, @total_default_style) }
        types = values.map { |value| value.is_a?(Numeric) ? :float : :string }
        sheet.add_row(values, style: styles, types: types)
      end

      def freeze_header(sheet)
        sheet.sheet_view.pane do |pane|
          pane.top_left_cell = "A2"
          pane.state = :frozen
          pane.y_split = 1
          pane.active_pane = :bottom_left
        end
      end

      def add_about_sheet(workbook)
        workbook.add_worksheet(name: "About") do |sheet|
          @about.fetch(:details, []).each do |label, value|
            sheet.add_row([label, value.to_s], style: [@label_style, nil], types: [:string, :string])
          end
          filters = @about.fetch(:filters, [])
          next if filters.empty?

          sheet.add_row([])
          sheet.add_row(["Filters"], style: @label_style)
          filters.each do |label, value|
            sheet.add_row([label, value.to_s], style: [@label_style, nil], types: [:string, :string])
          end
        end
      end
    end
  end
end
