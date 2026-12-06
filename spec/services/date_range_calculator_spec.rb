# spec/queries/date_range_query_spec.rb
require "rails_helper"

RSpec.describe DateRangeCalculator do
  around do |example|
    Time.use_zone("UTC") { example.run }
  end

  before do
    allow(Setting).to receive(:first_day_of_week).and_return(0)
  end

  def first_day_symbol(day_number)
    [:sunday, :monday, :tuesday, :wednesday, :thursday, :friday, :saturday][day_number]
  end

  describe "#call" do
    context "with month view" do
      it "returns correct range for specific month" do
        start_date, end_date = described_class.new({
          view: "month",
          year: 2024,
          month: "February"
        }).call

        # February 2024 starts on a Thursday, so start_date should be the previous Sunday
        expect(start_date).to eq(Time.zone.local(2024, 1, 28).beginning_of_day)
        # February 2024 ends on a Thursday, so end_date should be the next Saturday
        expect(end_date).to eq(Time.zone.local(2024, 3, 2).end_of_day)
      end

      it "handles numeric month input" do
        start_date, end_date = described_class.new({
          view: "month",
          year: 2024,
          month: 2
        }).call

        expect(start_date).to eq(Time.zone.local(2024, 1, 28).beginning_of_day)
        expect(end_date).to eq(Time.zone.local(2024, 3, 2).end_of_day)
      end

      it "defaults to current month when no params given" do
        current_time = Time.zone.local(2024, 2, 15)
        allow(Time).to receive(:current).and_return(current_time)

        start_date, end_date = described_class.new({ view: "month" }).call

        expect(start_date).to eq(Time.zone.local(2024, 1, 28).beginning_of_day)
        expect(end_date).to eq(Time.zone.local(2024, 3, 2).end_of_day)
      end

      it "adjusts ranges when first day of the week is changed" do
        new_first_day = 1
        allow(Setting).to receive(:first_day_of_week).and_return(new_first_day)

        start_date, end_date = described_class.new({
          view: "month",
          year: 2024,
          month: "February"
        }).call

        day_symbol = first_day_symbol(new_first_day)
        last_day_symbol = first_day_symbol((new_first_day - 1) % 7)
        expected_start = Time.zone.local(2024, 2, 1).beginning_of_month.prev_occurring(day_symbol)
        expected_end = Time.zone.local(2024, 2, 1).end_of_month.next_occurring(last_day_symbol).end_of_day

        expect(start_date).to eq(expected_start)
        expect(end_date).to eq(expected_end)
      end
    end

    context "with week view" do
      it "returns correct range for specific date" do
        start_date, end_date = described_class.new({
          view: "week",
          date: "2024-02-15"
        }).call

        expect(start_date).to eq(Time.zone.local(2024, 2, 11))  # Sunday
        expect(end_date).to eq(Time.zone.local(2024, 2, 17).end_of_day)  # Saturday
      end

      it "defaults to current week when no date given" do
        params = { view: "week" }
        current_time = Time.zone.local(2024, 2, 15)
        allow(Time).to receive(:current).and_return(current_time)

        start_date, end_date = described_class.new(params).call
        expect(start_date).to eq(Time.zone.local(2024, 2, 11))  # Sunday
        expect(end_date).to eq(Time.zone.local(2024, 2, 17).end_of_day)  # Saturday
      end

      it "adjusts week range when first day of week setting changes" do
        new_first_day = 1
        allow(Setting).to receive(:first_day_of_week).and_return(new_first_day)

        reference = Time.zone.parse("2024-02-15")
        start_date, end_date = described_class.new({
          view: "week",
          date: "2024-02-15"
        }).call

        day_symbol = first_day_symbol(new_first_day)
        expected_start = reference.beginning_of_week(day_symbol)
        expected_end = reference.end_of_week(day_symbol).end_of_day

        expect(start_date).to eq(expected_start)
        expect(end_date).to eq(expected_end)
      end

      it "adjusts week range for different first day values" do
        new_first_day = 2
        allow(Setting).to receive(:first_day_of_week).and_return(new_first_day)

        reference = Time.zone.parse("2024-02-15")
        start_date, end_date = described_class.new({
          view: "week",
          date: "2024-02-15"
        }).call

        day_symbol = first_day_symbol(new_first_day)
        expected_start = reference.beginning_of_week(day_symbol)
        expected_end = reference.end_of_week(day_symbol).end_of_day

        expect(start_date).to eq(expected_start)
        expect(end_date).to eq(expected_end)
      end
    end

    context "with day view" do
      it "returns correct range for specific date" do
        start_date, end_date = described_class.new({
          view: "day",
          date: "2024-02-15"
        }).call

        expect(start_date).to eq(Time.zone.local(2024, 2, 15).beginning_of_day)
        expect(end_date).to eq(Time.zone.local(2024, 2, 15).end_of_day)
      end

      it "defaults to current day when no date given" do
        current_time = Time.zone.local(2024, 2, 15, 14, 30)  # 2:30 PM
        allow(Time).to receive(:current).and_return(current_time)

        start_date, end_date = described_class.new({ view: "day" }).call

        expect(start_date).to eq(Time.zone.local(2024, 2, 15).beginning_of_day)
        expect(end_date).to eq(Time.zone.local(2024, 2, 15).end_of_day)
      end
    end

    context "with agenda view" do
      it "returns correct range for specific start and end dates" do
        start_date, end_date = described_class.new({
          view: "agenda",
          start: "2024-02-15",
          end: "2024-03-15"
        }).call

        expect(start_date).to eq(Time.zone.local(2024, 2, 15))
        expect(end_date).to eq(Time.zone.local(2024, 3, 15).end_of_day)
      end

      it "defaults to 30 days from start when no end date given" do
        start_date, end_date = described_class.new({
          view: "agenda",
          start: "2024-02-15"
        }).call

        expect(start_date).to eq(Time.zone.local(2024, 2, 15))
        expect(end_date).to eq(Time.zone.local(2024, 3, 16).end_of_day)  # 30 days later
      end

      it "defaults to the current month when no params given" do
        current_time = Time.zone.local(2024, 2, 15)
        allow(Time).to receive(:current).and_return(current_time)

        start_date, end_date = described_class.new({ view: "agenda" }).call

        expect(start_date).to eq(Time.zone.local(2024, 2, 1))
        expect(end_date).to eq(Time.zone.local(2024, 2, 29).end_of_day)
      end

      it "covers the month of the date param to match the agenda view" do
        start_date, end_date = described_class.new({ view: "agenda", date: "2024-03-20" }).call

        expect(start_date).to eq(Time.zone.local(2024, 3, 1))
        expect(end_date).to eq(Time.zone.local(2024, 3, 31).end_of_day)
      end
    end

    context "with invalid inputs" do
      it "handles invalid month names gracefully" do
        params = {
          view: "month",
          year: 2024,
          month: "Invalid"
        }

        expect {
          described_class.new(params).call
        }.to raise_error(Date::Error)
      end

      it "handles invalid dates gracefully" do
        params = {
          view: "day",
          date: "not-a-date"
        }

        expect {
          described_class.new(params).call
        }.to raise_error(ArgumentError)
      end
    end

    context "with default view" do
      it "defaults to month view when no view specified" do
        current_time = Time.zone.local(2024, 2, 15)
        allow(Time).to receive(:current).and_return(current_time)

        start_date, end_date = described_class.new.call

        expect(start_date).to eq(Time.zone.local(2024, 1, 28).beginning_of_day)
        expect(end_date).to eq(Time.zone.local(2024, 3, 2).end_of_day)
      end
    end
  end
end
