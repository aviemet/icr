# frozen_string_literal: true

require "rails_helper"
require "zlib"

RSpec.describe Reports::Custom::Pdf::Document do
  def build_sheet(portrait_path: nil)
    user = create(:user)

    described_class.build(title: "Face Sheet", user: user) do |pdf|
      pdf.with_side_portrait(portrait_path) do
        pdf.draw_title_banner
        pdf.field_row(
          nil,
          "  East Bev, Virginia, 86242",
          "UCI #",
          "4661400",
          left_options: { plain: true },
        )
      end
      pdf.section("Allergies")
      pdf.paragraph("Penicillin - Rash - moderate")
      pdf.table(["Employee", "Phone"], [["Lazaro Crooks", "-"]])
    end
  end

  def pdf_content_streams(bytes)
    source = bytes.b
    streams = []
    offset = 0

    while (marker = source.index(/stream\r?\n/, offset))
      header_end = source.index("\n", marker) + 1
      body_end = source.index("endstream", header_end)
      raw = source.byteslice(header_end, body_end - header_end).sub(/\r?\n\z/, "")
      streams << inflate_pdf_stream(raw)
      offset = body_end + "endstream".length
    end

    streams
  end

  def inflate_pdf_stream(raw)
    Zlib::Inflate.inflate(raw)
  rescue Zlib::DataError
    raw
  end

  def pdf_text_runs(bytes)
    pdf_content_streams(bytes).flat_map { |stream| text_runs_from_stream(stream) }
  end

  def text_runs_from_stream(stream)
    fill = [0.0, 0.0, 0.0]
    stack = []
    runs = []
    lines = stream.to_s.split("\n")
    index = 0

    while index < lines.length
      line = lines[index].strip

      if line == "q"
        stack << fill.dup
      elsif line == "Q"
        fill = stack.pop || fill
      elsif (match = line.match(/\A([0-9.]+) ([0-9.]+) ([0-9.]+) scn\z/))
        fill = match.captures.map(&:to_f)
      elsif line == "BT"
        block = []
        index += 1
        while index < lines.length && lines[index].strip != "ET"
          block << lines[index]
          index += 1
        end
        text = decode_pdf_text(block.join("\n"))
        runs << { fill: fill.map { |channel| channel.round(5) }, text: text } if text.strip.present?
      end

      index += 1
    end

    runs
  end

  def decode_pdf_text(block)
    block.scan(/<([0-9A-Fa-f]*)>/).flatten.map { |hex|
      hex.blank? ? "" : [hex].pack("H*")
    }.join
  end

  def light_gray_fill?(fill)
    red, green, blue = fill
    fill.min > 0.7 && (red - green).abs < 0.08 && (green - blue).abs < 0.08 && (red - blue).abs < 0.08
  end

  def fills_for(runs, text)
    runs.select { |run| run[:text] == text }.map { |run| run[:fill] }
  end

  it "keeps body text black after drawing a client portrait" do
    portrait_path = Rails.root.join("spec/fixtures/files/sample.png").to_s
    runs = pdf_text_runs(build_sheet(portrait_path: portrait_path))

    expect(fills_for(runs, "East Bev, Virginia, 86242")).to eq([[0.0, 0.0, 0.0]])
    expect(fills_for(runs, "Penicillin - Rash - moderate")).to eq([[0.0, 0.0, 0.0]])
    expect(fills_for(runs, "Employee")).to eq([[0.0, 0.0, 0.0]])
    expect(fills_for(runs, "Lazaro Crooks")).to eq([[0.0, 0.0, 0.0]])
    expect(runs.select { |run| run[:text].start_with?("Printed by:") }.pluck(:fill)).to eq([[0.0, 0.0, 0.0]])
    expect(runs.select { |run| light_gray_fill?(run[:fill]) }).to be_empty
  end

  it "draws the missing-photo label in black" do
    runs = pdf_text_runs(build_sheet)

    expect(fills_for(runs, "No Photo")).to eq([[0.0, 0.0, 0.0]])
    expect(fills_for(runs, "Penicillin - Rash - moderate")).to eq([[0.0, 0.0, 0.0]])
    expect(runs.select { |run| light_gray_fill?(run[:fill]) }).to be_empty
  end
end
