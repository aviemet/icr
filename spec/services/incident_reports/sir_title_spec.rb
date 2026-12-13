require "rails_helper"

RSpec.describe IncidentReports::SirTitle do
  it "fills the default template with client name, incident date, and regional center" do
    center = create(:regional_center, name: "Regional Center of the East Bay")
    report = create(
      :incident_report,
      regional_center: center,
      client_name: "Jordan Hale",
      occurred_at: Time.zone.local(2026, 12, 9, 15, 15),
    )

    expect(described_class.call(incident_report: report, regional_center: center)).to eq(
      "SIR - Jordan Hale - December 9, 2026 - Regional Center of the East Bay",
    )
  end

  it "uses the configured title format" do
    Setting.sir_title_format = "{first_name} {last_initial} {incident_time:h:mm A} {client_uci}"
    report = create(
      :incident_report,
      client_name: "Jordan Hale",
      client_uci: "7654321",
      occurred_at: Time.zone.local(2026, 12, 9, 15, 15),
    )

    expect(described_class.call(incident_report: report, regional_center: report.regional_center)).to eq(
      "Jordan H 3:15 PM 7654321",
    )
  end
end
