require "rails_helper"

RSpec.describe IncidentReports::SirForm do
  it "loads the current RCEB catalog keys used by capture and export" do
    form = described_class.current

    expect(form.code).to eq("rceb")
    expect(form.revision).to eq("3.19.26")
    expect(form.type_keys).to include("abuse_physical", "missing_person", "death")
    expect(form.answer_keys).to include("client_name", "police_badge", "other_agency_label")
    expect(form.category_name_for(["injury_fracture"])).to eq("Serious Injury/Accident")
    expect(form.category_name_for(["missing_person"])).to eq("Unauthorized Absence")
  end
end
