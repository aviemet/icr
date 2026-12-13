require "rails_helper"

RSpec.describe Shifts::WeeklyCoveragePattern do
  def clock_seconds(value)
    Time.zone.parse(value).seconds_since_midnight
  end

  def covered_seconds(entries, day_of_week)
    entries.select { |entry| entry[:day_of_week] == day_of_week }.sum do |entry|
      start_seconds = clock_seconds(entry[:starts_at])
      end_seconds = clock_seconds(entry[:ends_at])
      end_seconds += 1.day.to_i if end_seconds <= start_seconds
      end_seconds - start_seconds
    end
  end

  def calendar_hours(entries)
    hours = Hash.new { |hash, key| hash[key] = Hash.new(0) }
    entries.each do |entry|
      start_seconds = clock_seconds(entry[:starts_at])
      end_seconds = clock_seconds(entry[:ends_at])
      overnight = end_seconds <= start_seconds
      start_day = entry[:day_of_week]
      next_day = (start_day + 1) % 7
      if overnight
        hours[entry[:employee]][start_day] += (1.day.to_i - start_seconds) / 3600.0
        hours[entry[:employee]][next_day] += end_seconds / 3600.0
      else
        hours[entry[:employee]][start_day] += (end_seconds - start_seconds) / 3600.0
      end
    end
    hours
  end

  it "covers every second of each weekday with distinct attendants and no overtime load" do
    attendants = create_list(:employee, 5)
    entries = described_class.attributes(attendants)

    expect(entries.size).to eq(21)
    expect(entries.pluck(:employee).uniq.size).to be > 1
    expect(entries.count { |entry| entry[:starts_at] == "22:00:00" && entry[:ends_at] == "06:00:00" }).to eq(7)

    (0..6).each do |day_of_week|
      expect(covered_seconds(entries, day_of_week)).to eq(1.day.to_i)
      day_employees = entries.select { |entry| entry[:day_of_week] == day_of_week }.map { |entry| entry[:employee] }
      expect(day_employees.uniq.size).to eq(day_employees.size)
    end

    last_overnight = entries.find { |entry| entry[:day_of_week] == 6 && entry[:starts_at] == "22:00:00" }
    first_morning = entries.find { |entry| entry[:day_of_week] == 0 && entry[:starts_at] == "06:00:00" }
    expect(last_overnight[:ends_at]).to eq("06:00:00")
    expect(first_morning).to be_present
    expect(first_morning[:employee]).not_to eq(last_overnight[:employee])

    calendar_hours(entries).each_value do |day_hours|
      day_hours.each_value { |hours| expect(hours).to be <= Setting.overtime_daily_hours }
      expect(day_hours.values.sum).to be <= Setting.overtime_weekly_hours
    end
  end

  it "returns no entries when fewer than five attendants are available" do
    expect(described_class.attributes(create_list(:employee, 4))).to eq([])
  end
end
