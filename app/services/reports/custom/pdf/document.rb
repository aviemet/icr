# frozen_string_literal: true

require "prawn"
require "prawn/table"

module Reports
  module Custom
    module Pdf
      class Document
        def self.build(title:, user:, page_layout: :portrait, &block)
          document = new(title: title, user: user, page_layout: page_layout)
          yield document
          document.render
        end

        def initialize(title:, user:, page_layout: :portrait)
          @title = title
          @user = user
          @pdf = Prawn::Document.new(
            page_size: "LETTER",
            page_layout: page_layout,
            margin: [36, 36, 40, 36],
          )
          @accent = accent_from_settings
          @pdf.default_leading = 2
          @pdf.fill_color "000000"
          @pdf.stroke_color "000000"
        end

        def accent_color
          @accent
        end

        def content_width
          @pdf.bounds.width
        end

        delegate :cursor, to: :@pdf
        delegate :move_down, to: :@pdf
        delegate :move_cursor_to, to: :@pdf

        def draw_title_banner
          company = Setting.company_name.to_s
          if company.present?
            @pdf.text company, size: 9, style: :bold, color: @accent
          end
          @pdf.text @title.to_s, size: 18, style: :bold, color: @accent
          @pdf.move_down 6
        end

        def with_side_portrait(portrait_path = nil, portrait_width: 108, portrait_height: 132, gap: 12)
          start_y = @pdf.cursor
          content_width = @pdf.bounds.width - portrait_width - gap

          @pdf.float do
            @pdf.bounding_box(
              [@pdf.bounds.width - portrait_width, start_y],
              width: portrait_width,
              height: portrait_height,
            ) do
              draw_portrait_frame(portrait_path, portrait_width, portrait_height)
            end
          end

          @pdf.bounding_box([0, start_y], width: content_width) do
            yield content_width
          end

          portrait_bottom = start_y - portrait_height
          if @pdf.cursor > portrait_bottom
            @pdf.move_cursor_to(portrait_bottom)
          end
          @pdf.move_down 4
        end

        def field_row(left_label, left_value, right_label = nil, right_value = nil, size: 9, left_options: {}, right_options: {}, after: 1)
          start_y = @pdf.cursor
          gap = 12
          half = (@pdf.bounds.width - gap) / 2.0
          left_width = right_label ? half : @pdf.bounds.width

          if right_label
            @pdf.float do
              @pdf.bounding_box([half + gap, start_y], width: half) do
                label_value(
                  right_label,
                  right_value,
                  size: size,
                  value_color: right_options.fetch(:value_color, "000000"),
                  value_style: right_options[:value_style],
                )
              end
            end
          end

          @pdf.span(left_width, position: :left) do
            if left_options[:plain]
              @pdf.text(left_value.to_s.presence || " ", size: size, color: "000000")
            elsif left_label.present?
              label_value(
                left_label,
                left_value,
                size: size,
                value_color: left_options.fetch(:value_color, "000000"),
                value_style: left_options[:value_style],
              )
            elsif right_label
              @pdf.text " ", size: size
            end
          end

          @pdf.move_down after
        end

        def section(heading)
          @pdf.move_down 6
          stroke_rule
          @pdf.move_down 2
          @pdf.text heading.to_s, style: :bold, size: 11, color: @accent
          @pdf.move_down 2
        end

        def label_value(label, value, size: 9, value_color: "000000", value_style: nil)
          display = value.to_s.presence || Base::BLANK
          lines = display.split("\n", -1)
          value_fragment = { text: lines.first.to_s, size: size, color: value_color }
          value_fragment[:styles] = [value_style] if value_style.present?

          @pdf.formatted_text [
            { text: "#{label}: ", styles: [:bold], size: size, color: "000000" },
            value_fragment,
          ]

          lines.drop(1).each do |line|
            @pdf.text "  #{line}", size: size, color: value_color
          end
        end

        def label_value_line(pairs, size: 9)
          fragments = []
          pairs.each_with_index do |(label, value), index|
            fragments << { text: "               " } if index.positive?
            fragments << { text: "#{label}: ", styles: [:bold], size: size, color: "000000" }
            fragments << {
              text: value.to_s.presence || Base::BLANK,
              size: size,
              color: "000000",
            }
          end
          @pdf.formatted_text(fragments)
        end

        def paragraph(text)
          content = text.to_s
          return if content.blank?

          @pdf.text content, size: 9, color: "000000"
        end

        def table(headers, rows)
          return if rows.empty?

          data = [headers] + rows
          @pdf.table(
            data,
            header: true,
            width: @pdf.bounds.width,
            cell_style: {
              size: 8,
              padding: [2, 4, 2, 0],
              borders: [],
              text_color: "000000",
            },
          ) do
            row(0).font_style = :bold
            row(0).padding = [1, 4, 4, 0]
          end
        end

        def grid(headers, rows, column_widths: nil, size: 7)
          return if rows.empty?

          options = {
            header: true,
            cell_style: {
              size: size,
              padding: [2, 2, 2, 2],
              border_width: 0.4,
              border_color: "999999",
              text_color: "000000",
              overflow: :shrink_to_fit,
            },
          }
          if column_widths
            options[:column_widths] = column_widths
          else
            options[:width] = @pdf.bounds.width
          end
          @pdf.table([headers] + rows, options) do
            row(0).font_style = :bold
            row(0).background_color = "EEEEEE"
          end
        end

        def render
          install_footer
          @pdf.render
        end

        private

        def draw_portrait_frame(portrait_path, portrait_width, portrait_height)
          @pdf.save_graphics_state do
            @pdf.fill_color "F5F5F5"
            @pdf.fill_rectangle([0, portrait_height], portrait_width, portrait_height)
            @pdf.stroke_color "CCCCCC"
            @pdf.line_width 0.5
            @pdf.stroke_bounds

            if portrait_path.present?
              @pdf.image(
                portrait_path,
                fit: [portrait_width - 4, portrait_height - 4],
                position: :center,
                vposition: :center,
              )
            else
              @pdf.fill_color "000000"
              @pdf.text_box(
                "No Photo",
                at: [4, portrait_height - 4],
                width: portrait_width - 8,
                height: portrait_height - 8,
                align: :center,
                valign: :center,
                size: 9,
                style: :italic,
              )
            end
          end
        end

        def accent_from_settings
          hex = Setting.primary_color.to_s.delete("#").upcase
          return hex if hex.match?(/\A[0-9A-F]{6}\z/)

          Setting::DEFAULT_SETTINGS[:primary_color].to_s.delete("#").upcase
        end

        def stroke_rule
          @pdf.stroke_color "333333"
          @pdf.line_width 0.6
          @pdf.stroke_horizontal_rule
          @pdf.stroke_color "000000"
        end

        def install_footer
          name = @user.person&.name.presence || @user.email
          line = "Printed by: #{name} on #{Formatters.date(Time.current)}"
          @pdf.number_pages(
            line,
            at: [@pdf.bounds.left, -10],
            width: @pdf.bounds.width - 50,
            align: :left,
            size: 8,
            color: "000000",
          )
          @pdf.number_pages(
            "<page>",
            at: [@pdf.bounds.right - 40, -10],
            width: 40,
            align: :right,
            size: 8,
            color: "000000",
          )
        end
      end
    end
  end
end
