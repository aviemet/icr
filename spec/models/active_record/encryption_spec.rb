require "rails_helper"

RSpec.describe ActiveRecord::Encryption do
  it "round-trips deterministic UCI lookup and keeps plaintext out of the table" do
    client = create(:client, uci_number: "UCI-SECRET-99", medi_cal_number: "MC-SECRET-42")

    stored_uci = Client.connection.select_value(
      Client.sanitize_sql_array(["SELECT uci_number FROM clients WHERE id = ?", client.id]),
    )
    stored_medi_cal = Client.connection.select_value(
      Client.sanitize_sql_array(["SELECT medi_cal_number FROM clients WHERE id = ?", client.id]),
    )

    expect(stored_uci).not_to include("UCI-SECRET-99")
    expect(stored_medi_cal).not_to include("MC-SECRET-42")
    expect(Client.find_by(uci_number: "UCI-SECRET-99")).to eq(client)
    expect(client.reload.medi_cal_number).to eq("MC-SECRET-42")
  end

  it "keeps SIR answers encrypted at rest" do
    report = create(:incident_report, client_name: "SIR-SECRET-NAME")

    stored = IncidentReport.connection.select_value(
      IncidentReport.sanitize_sql_array(["SELECT sir_answers FROM incident_reports WHERE id = ?", report.id]),
    )

    expect(stored).not_to include("SIR-SECRET-NAME")
    expect(report.reload.client_name).to eq("SIR-SECRET-NAME")
  end

  it "round-trips a date of birth and an identification number" do
    person = create(:person, dob: Date.new(1990, 1, 2))
    identification = create(:identification, number: "ID-SECRET-1", extra_fields: { "issuer" => "CA" })

    stored_dob = Person.connection.select_value(
      Person.sanitize_sql_array(["SELECT dob FROM people WHERE id = ?", person.id]),
    )

    expect(stored_dob).not_to include("1990-01-02")
    expect(person.reload.dob).to eq(Date.new(1990, 1, 2))
    expect(Identification.find_by(number: "ID-SECRET-1")).to eq(identification)
    expect(identification.reload.extra_fields).to eq("issuer" => "CA")
  end

  it "filters encrypted attributes from logs" do
    expect(Client.filter_attributes.map(&:to_s)).to include(
      "uci_number",
      "medi_cal_number",
      "communication_notes",
      "ihss_notes",
    )
    expect(Rails.application.config.filter_parameters.inspect).to include("uci_number")
  end

  it "stores ciphertext-shaped values in PaperTrail" do
    client = create(:client, communication_notes: "before")
    client.update!(communication_notes: "SECRET-NOTE-XYZ")

    changes = client.versions.last.object_changes
    expect(changes).not_to include("SECRET-NOTE-XYZ")
    expect(changes).to include("p")
  end
end
