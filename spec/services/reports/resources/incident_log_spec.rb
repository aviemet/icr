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

  it "never marks FIR reports as late notifications and filters by report_type" do
    occurred_at = 3.days.ago
    fir = create(:incident_report, report_type: "fir", occurred_at: occurred_at, agency_notified_at: nil)
    sir = create(:incident_report, report_type: "sir", occurred_at: occurred_at, agency_notified_at: nil)

    expect(described_class.late_notification?(fir)).to be(false)
    expect(described_class.late_notification?(sir)).to be(true)

    filters = {
      "date_range" => 5.days.ago.to_date..Date.current,
      "report_type" => "fir",
      "late_only" => false,
    }
    results = described_class.apply_filters(IncidentReport.all, filters)
    expect(results).to eq([fir])
  end
end
