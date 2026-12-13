require "rails_helper"

RSpec.describe Catalog::RegionalCentersSeed do
  it "upserts regional centers from the committed snapshot with contact details" do
    described_class.call

    expect(RegionalCenter.count).to be >= 21

    east_bay = RegionalCenter.find_by!(code: "rceb")
    expect(east_bay.name).to eq("Regional Center of the East Bay")
    expect(east_bay.contact).to be_present
    expect(east_bay.websites.map(&:url)).to include("https://www.rceb.org")
    expect(east_bay.addresses.first&.city).to eq("San Leandro")

    expect {
      described_class.call
    }.not_to change(RegionalCenter, :count)
  end

  it "reassigns dependents and removes regional centers that are not in the snapshot" do
    extra_center = create(:regional_center, code: "rc99", name: "Regional Center 99")
    client = create(:client, regional_center: extra_center)
    Company.instance.update!(regional_center: extra_center)
    report = create(:incident_report, client: client, regional_center: extra_center)

    described_class.call

    snapshot_codes = JSON.parse(File.read(described_class::SNAPSHOT_PATH)).map { |entry| entry.fetch("code") }
    fallback_center = RegionalCenter.find_by!(code: "rceb")

    expect(RegionalCenter.pluck(:code)).to match_array(snapshot_codes)
    expect(client.reload.regional_center).to eq(fallback_center)
    expect(Company.instance.reload.regional_center).to eq(fallback_center)
    expect(report.reload.regional_center).to eq(fallback_center)
  end
end
