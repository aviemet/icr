# frozen_string_literal: true

require "rails_helper"

RSpec.describe Shifts::Overlap do
  def build_shift_event(employee:, starts_at:, ends_at:, client: nil, name: nil, patterns: [])
    event = Calendar::Event.new(
      name: name,
      starts_at: starts_at,
      ends_at: ends_at,
      category_id: Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category|
        category.system = true
      }.id,
    )
    if client
      event.event_participants.build(participant: client)
      ClientsAttendant.find_or_create_by!(client: client, attendant: employee) do |assignment|
        assignment.starts_at = 4.years.ago
      end
    end
    event.build_shift(
      employee: employee,
      service_type: ServiceType.find_by(slug: "regular") || create(:service_type, :system),
    )
    patterns.each { |attrs| event.recurring_patterns.build(attrs) }
    event
  end

  it "names the other client and the conflicting times" do
    employee = create(:employee, :employed)
    employee.person.update!(first_name: "Jordan", last_name: "Lee")
    client = create(:client)
    client.person.update!(first_name: "Casey", last_name: "Nguyen")
    other_client = create(:client)
    starts_at = Time.zone.parse("2026-11-16 09:00")
    ends_at = Time.zone.parse("2026-11-16 17:00")
    build_shift_event(employee: employee, client: client, starts_at: starts_at, ends_at: ends_at).save!
    candidate = build_shift_event(
      employee: employee,
      client: other_client,
      starts_at: starts_at + 1.hour,
      ends_at: ends_at - 1.hour,
    )

    message = described_class.message_for(candidate.shift)

    expect(message).to include("Jordan Lee")
    expect(message).to include("Casey Nguyen")
    expect(message).to include("9:00 AM")
    expect(message).to include("5:00 PM")
    expect(message).to include("Nov 16, 2026")
    expect(candidate).not_to be_valid
    expect(candidate.shift.errors[:base].join).to include("Casey Nguyen")
  end

  it "allows a shift that starts when the previous one ends" do
    employee = create(:employee, :employed)
    client = create(:client)
    other_client = create(:client)
    starts_at = Time.zone.parse("2026-11-16 09:00")
    ends_at = Time.zone.parse("2026-11-16 17:00")
    build_shift_event(employee: employee, client: client, starts_at: starts_at, ends_at: ends_at).save!
    candidate = build_shift_event(
      employee: employee,
      client: other_client,
      starts_at: ends_at,
      ends_at: ends_at + 4.hours,
    )

    expect(described_class.message_for(candidate.shift)).to be_nil
  end

  it "allows the same times for a different employee" do
    employee = create(:employee, :employed)
    other_employee = create(:employee, :employed)
    client = create(:client)
    starts_at = Time.zone.parse("2026-11-16 09:00")
    ends_at = Time.zone.parse("2026-11-16 17:00")
    build_shift_event(employee: employee, client: client, starts_at: starts_at, ends_at: ends_at).save!
    candidate = build_shift_event(employee: other_employee, client: client, starts_at: starts_at, ends_at: ends_at)

    expect(described_class.message_for(candidate.shift)).to be_nil
  end

  it "rejects a later one-off that lands on a weekly series" do
    employee = create(:employee, :employed)
    client = create(:client)
    client.person.update!(first_name: "Casey", last_name: "Nguyen")
    other_client = create(:client)
    starts_at = Time.zone.parse("2026-11-16 09:00")
    ends_at = Time.zone.parse("2026-11-16 17:00")
    build_shift_event(
      employee: employee,
      client: client,
      starts_at: starts_at,
      ends_at: ends_at,
      patterns: [{ recurring_type: :weekly, offset: 1, day_of_week: starts_at.wday }],
    ).save!
    candidate = build_shift_event(
      employee: employee,
      client: other_client,
      starts_at: starts_at + 1.week,
      ends_at: ends_at + 1.week,
    )

    expect(described_class.message_for(candidate.shift)).to include("Casey Nguyen")
  end

  it "rejects a current one-off against a weekly series that started more than two years earlier" do
    employee = create(:employee, :employed)
    client = create(:client)
    client.person.update!(first_name: "Casey", last_name: "Nguyen")
    other_client = create(:client)
    series_start = Time.zone.local(2022, 1, 3, 9, 0, 0)
    current = Time.zone.local(2026, 11, 30, 9, 0, 0)
    build_shift_event(
      employee: employee,
      client: client,
      starts_at: series_start,
      ends_at: series_start + 8.hours,
      patterns: [{ recurring_type: :weekly, offset: 1, day_of_week: series_start.wday }],
    ).save!
    candidate = build_shift_event(
      employee: employee,
      client: other_client,
      starts_at: current,
      ends_at: current + 8.hours,
    )

    expect(current).to be > (series_start + 2.years)
    expect(current.wday).to eq(series_start.wday)
    expect(described_class.message_for(candidate.shift)).to include("Casey Nguyen")
  end

  it "allows a one-off on a different weekday from a weekly series" do
    employee = create(:employee, :employed)
    client = create(:client)
    other_client = create(:client)
    starts_at = Time.zone.parse("2026-11-16 09:00")
    ends_at = Time.zone.parse("2026-11-16 17:00")
    build_shift_event(
      employee: employee,
      client: client,
      starts_at: starts_at,
      ends_at: ends_at,
      patterns: [{ recurring_type: :weekly, offset: 1, day_of_week: starts_at.wday }],
    ).save!
    tuesday = starts_at + 1.day
    candidate = build_shift_event(
      employee: employee,
      client: other_client,
      starts_at: tuesday,
      ends_at: tuesday + 8.hours,
    )

    expect(described_class.message_for(candidate.shift)).to be_nil
  end

  it "does not treat an edit of a shift as a conflict with itself" do
    employee = create(:employee, :employed)
    client = create(:client)
    event = build_shift_event(
      employee: employee,
      client: client,
      starts_at: Time.zone.parse("2026-11-16 09:00"),
      ends_at: Time.zone.parse("2026-11-16 17:00"),
    )
    event.save!
    event.notes = "Bring the binder"

    expect(described_class.message_for(event.shift)).to be_nil
    expect(event).to be_valid
  end

  it "names a shift that has no client by its event name" do
    employee = create(:employee, :employed)
    client = create(:client)
    starts_at = Time.zone.parse("2026-11-16 09:00")
    ends_at = Time.zone.parse("2026-11-16 17:00")
    build_shift_event(employee: employee, name: "Vacation", starts_at: starts_at, ends_at: ends_at).save!
    candidate = build_shift_event(employee: employee, client: client, starts_at: starts_at, ends_at: ends_at)

    expect(described_class.message_for(candidate.shift)).to include("Vacation")
  end

  it "counts further overlapping shifts after the earliest one" do
    employee = create(:employee, :employed)
    early_client = create(:client)
    early_client.person.update!(first_name: "Casey", last_name: "Nguyen")
    later_client = create(:client)
    other_client = create(:client)
    starts_at = Time.zone.parse("2026-11-16 09:00")
    build_shift_event(
      employee: employee,
      client: early_client,
      starts_at: starts_at,
      ends_at: starts_at + 3.hours,
    ).save!
    build_shift_event(
      employee: employee,
      client: later_client,
      starts_at: starts_at + 3.hours,
      ends_at: starts_at + 8.hours,
    ).save!
    candidate = build_shift_event(
      employee: employee,
      client: other_client,
      starts_at: starts_at,
      ends_at: starts_at + 8.hours,
    )

    message = described_class.message_for(candidate.shift)

    expect(message).to include("Casey Nguyen")
    expect(message).to include("1 more overlapping shift")
  end

  describe "recurring candidates" do
    let(:employee) { create(:employee, :employed) }
    let(:other_client) { create(:client) }
    let(:starts_at) { Time.zone.parse("2026-11-16 09:00") }
    let(:ends_at) { Time.zone.parse("2026-11-16 17:00") }

    def existing_shift_at(start_time, **)
      build_shift_event(
        employee: employee,
        client: create(:client),
        starts_at: start_time,
        ends_at: start_time + 8.hours,
        **,
      ).save!
    end

    def candidate_with(patterns)
      build_shift_event(employee: employee, client: other_client, starts_at: starts_at, ends_at: ends_at, patterns: patterns)
    end

    it "finds a one-off several weeks after an open-ended weekly candidate begins" do
      existing_shift_at(starts_at + 1.week)
      candidate = candidate_with([{ recurring_type: :weekly, offset: 1, day_of_week: starts_at.wday }])

      expect(described_class.message_for(candidate.shift)).to be_present
    end

    it "finds a one-off one month after a monthly candidate begins" do
      existing_shift_at(starts_at + 1.month)
      candidate = candidate_with([{ recurring_type: :monthly, offset: 1, day_of_month: starts_at.day }])

      expect(described_class.message_for(candidate.shift)).to be_present
    end

    it "finds a one-off one year after a yearly candidate begins" do
      existing_shift_at(starts_at + 1.year)
      candidate = candidate_with([{ recurring_type: :yearly, offset: 1, month_of_year: starts_at.month, day_of_month: starts_at.day }])

      expect(described_class.message_for(candidate.shift)).to be_present
    end

    it "ignores conflicts after a candidate series ends" do
      existing_shift_at(starts_at + 3.weeks)
      candidate = candidate_with([{ recurring_type: :weekly, offset: 1, day_of_week: starts_at.wday, end_date: (starts_at + 1.week).to_date }])

      expect(described_class.message_for(candidate.shift)).to be_nil
    end

    it "ignores conflicts after a candidate series reaches max_occurrences" do
      existing_shift_at(starts_at + 3.weeks)
      candidate = candidate_with([{ recurring_type: :weekly, offset: 1, day_of_week: starts_at.wday, max_occurrences: 2 }])

      expect(described_class.message_for(candidate.shift)).to be_nil
    end

    it "finds conflicts inside a candidate series that has max_occurrences" do
      existing_shift_at(starts_at + 1.week)
      candidate = candidate_with([{ recurring_type: :weekly, offset: 1, day_of_week: starts_at.wday, max_occurrences: 3 }])

      expect(described_class.message_for(candidate.shift)).to be_present
    end

    it "finds a recurring series that overlaps a recurring candidate" do
      existing_shift_at(starts_at + 2.hours, patterns: [{ recurring_type: :weekly, offset: 1, day_of_week: starts_at.wday }])
      candidate = candidate_with([{ recurring_type: :weekly, offset: 1, day_of_week: starts_at.wday }])

      expect(described_class.message_for(candidate.shift)).to be_present
    end
  end

  describe "incomplete shifts" do
    it "reports nothing for a shift without an employee" do
      shift = Shift.new(calendar_event: Calendar::Event.new(starts_at: 1.hour.ago, ends_at: Time.current))

      expect(described_class.message_for(shift)).to be_nil
    end

    it "reports nothing for a shift whose event has no end time" do
      employee = create(:employee, :employed)
      shift = Shift.new(employee: employee, calendar_event: Calendar::Event.new(starts_at: Time.current, ends_at: nil))

      expect(described_class.message_for(shift)).to be_nil
    end
  end
end
