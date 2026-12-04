# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Resources::IncidentLog do
  it "marks notifications later than 24 hours, including unnotified incidents past the deadline" do
    occurred_at = 3.days.ago
    on_time = build(:incident_report, occurred_at: occurred_at, agency_notified_at: occurred_at + 20.hours)
    late = build(:incident_report, occurred_at: occurred_at, agency_notified_at: occurred_at + 30.hours)
    unnotified = build(:incident_report, occurred_at: occurred_at, agency_notified_at: nil)

    expect(described_class.late_notification?(on_time)).to be(false)
    expect(described_class.late_notification?(late)).to be(true)
    expect(described_class.late_notification?(unnotified)).to be(true)
    expect(described_class.hours_to_notification(late)).to eq(30.0)
  end
end
