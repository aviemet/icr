require "rails_helper"

RSpec.describe Phi::EncryptExistingRows do
  it "encrypts a plaintext UCI left in the table" do
    client = create(:client, uci_number: "TEMP-UCI")
    Client.connection.execute(
      Client.sanitize_sql_array(["UPDATE clients SET uci_number = ? WHERE id = ?", "PLAIN-UCI-1", client.id]),
    )

    described_class.call

    expect(client.reload.uci_number).to eq("PLAIN-UCI-1")
    stored = Client.connection.select_value(
      Client.sanitize_sql_array(["SELECT uci_number FROM clients WHERE id = ?", client.id]),
    )
    expect(stored).not_to include("PLAIN-UCI-1")
  end
end
