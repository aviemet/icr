# frozen_string_literal: true

require "rails_helper"

RSpec.describe Calendar::Recurring::DestroySeries do
  def build_series(starts_at:, end_date: nil)
    client = create(:client)
    other_category = Category.type("Calendar::Event").find_or_create_by!(name: "Other") { |category|
      category.system = true
    }
    record = Calendar::Event.new(
      name: "Meeting",
      starts_at: starts_at,
      ends_at: starts_at + 8.hours,
      category_id: other_category.id,
    )
    record.event_participants.build(participant_id: client.id, participant_type: "Client")
    record.recurring_patterns.build(
      recurring_type: :weekly,
      offset: 1,
      day_of_week: starts_at.wday,
      end_date: end_date,
    )
    record.save!
    record
  end

  it "returns destroy for a non-shift recurring series" do
    event = build_series(starts_at: Time.zone.local(2026, 11, 16, 9, 0, 0))

    expect(described_class.call(event)).to eq(:destroy)
  end

  it "returns destroy when the event has no recurring patterns" do
    event = build_series(starts_at: Time.zone.local(2026, 11, 16, 9, 0, 0))
    event.recurring_patterns.destroy_all

    expect(described_class.call(event)).to eq(:destroy)
  end
end
