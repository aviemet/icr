require "rails_helper"

RSpec.describe IncidentReports::SirAnswers do
  it "decrypts questionnaire columns into export payload keys" do
    ciphertext = ActiveRecord::Encryption.encryptor.encrypt("Jordan Hale")
    answers = described_class.from_column_hash(
      {
        "client_name" => ciphertext,
        "client_sex" => "female",
        "ccl_contacted" => true,
        "ccl_contacted_on" => Date.new(2026, 12, 9),
        "report_date" => Date.new(2026, 12, 10),
      },
    )

    expect(answers.fetch("client_name")).to eq("Jordan Hale")
    expect(answers.fetch("client_sex")).to eq("female")
    expect(answers.fetch("ccl_contacted")).to be(true)
    expect(answers.fetch("ccl_contacted_on")).to eq("2026-12-09")
    expect(answers.fetch("report_date")).to eq("2026-12-10")

    report = create(
      :incident_report,
      sir_answers: answers,
      incident_types: ["abuse_physical"],
      occurred_at: Time.zone.local(2026, 12, 9, 15, 15),
    )
    payload = IncidentReports::SirExportPayload.call(report)

    expect(payload[:client_name]).to eq("Jordan Hale")
    expect(payload[:client_sex]).to eq("female")
    expect(payload[:ccl_contacted]).to be(true)
    expect(payload[:ccl_contacted_on]).to eq("12/09/2026")
    expect(payload[:incident_types]).to eq(["abuse_physical"])
  end
end
