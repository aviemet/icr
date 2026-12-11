require "rails_helper"

RSpec.describe IncidentReports::SirExportPayload do
  it "maps incident types, notifications, and narratives onto the canonical hash" do
    report = create(
      :incident_report,
      client_name: "Jordan Hale",
      client_dob: "1990-01-02",
      client_sex: "female",
      client_uci: "1234567",
      client_address: "10 Main St",
      incident_types: ["abuse_physical", "crime_larceny"],
      incident_type_other: "scraped knee",
      crime_type_other: "package theft",
      description: "<p>Staff observed a physical incident.</p>",
      individual_priority: "Staying with a preferred attendant",
      immediate_action: "Separated and checked for injury",
      prevention_plan: "Review staffing plan",
      witnesses: "Sam Witness 555-0100",
      optional_comments: "Follow up tomorrow",
      ccl_contacted: true,
      ccl_contacted_on: Date.new(2026, 12, 9),
      ccl_contact_name: "CCL Desk",
      police_contacted: true,
      police_contacted_on: Date.new(2026, 12, 9),
      police_contact_name: "Officer Lane",
      police_badge: "4412",
      medical_treatment: "Clinic visit",
      treating_physician: "Dr. Lane",
      hospital_name: "County Hospital",
      reporting_person_name: "Riley Reporter",
      reporting_person_phone: "555-0111",
      signature_text: "Riley Reporter",
      signed_on: Date.new(2026, 12, 10),
      occurred_at: Time.zone.local(2026, 12, 9, 15, 15),
      agency_notified_at: Time.zone.local(2026, 12, 9, 16, 0),
      regional_center_notified_person: "Alex Coordinator",
      location: "<p>Living room</p>",
    )

    payload = described_class.call(report)

    expect(payload[:client_name]).to eq("Jordan Hale")
    expect(payload[:client_dob]).to eq("01/02/1990")
    expect(payload[:incident_types]).to eq(["abuse_physical", "crime_larceny"])
    expect(payload[:incident_type_other]).to eq("scraped knee")
    expect(payload[:crime_type_other]).to eq("package theft")
    expect(payload[:description]).to eq("Staff observed a physical incident.")
    expect(payload[:individual_priority]).to eq("Staying with a preferred attendant")
    expect(payload[:immediate_action]).to eq("Separated and checked for injury")
    expect(payload[:prevention_plan]).to eq("Review staffing plan")
    expect(payload[:witnesses]).to eq("Sam Witness 555-0100")
    expect(payload[:optional_comments]).to eq("Follow up tomorrow")
    expect(payload[:ccl_contacted]).to be(true)
    expect(payload[:ccl_contacted_on]).to eq("12/09/2026")
    expect(payload[:ccl_contact_name]).to eq("CCL Desk")
    expect(payload[:police_contact_name]).to eq("Officer Lane")
    expect(payload[:police_badge]).to eq("4412")
    expect(payload[:notified_on]).to eq("12/09/2026")
    expect(payload[:notified_person]).to eq("Alex Coordinator")
    expect(payload[:incident_date]).to eq("12/09/2026")
    expect(payload[:incident_time]).to eq("03:15 PM")
    expect(payload[:location]).to eq("Living room")
    expect(payload[:reporting_person]).to eq("Riley Reporter 555-0111")
    expect(payload[:signature_text]).to eq("Riley Reporter")
    expect(payload[:signed_on]).to eq("12/10/2026")
  end
end
