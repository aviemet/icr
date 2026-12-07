require "rails_helper"

RSpec.describe Clients::AttendantColors::Toggle do
  it "seeds missing attendant colors from employee colors and turns custom colors on" do
    client = create(:client)
    assignment = create(:clients_attendant, client: client)

    described_class.call(client: client, enabled: true)

    client.reload
    expect(client.custom_attendant_colors?).to be(true)
    expect(client.color_for("employees", assignment.attendant_id)).to eq(assignment.attendant.color)
  end

  it "keeps colors an admin already chose" do
    client = create(:client)
    client.update_custom_attendant_colors!(true)
    assignment = create(:clients_attendant, client: client)
    assignment.update!(color: "#abcdef")
    client.update_custom_attendant_colors!(false)

    described_class.call(client: client, enabled: true)

    expect(client.reload.color_for("employees", assignment.attendant_id)).to eq("#abcdef")
  end

  it "turns custom colors off and keeps the saved map" do
    client = create(:client)
    assignment = create(:clients_attendant, client: client)
    described_class.call(client: client, enabled: true)

    described_class.call(client: client, enabled: false)

    client.reload
    expect(client.custom_attendant_colors?).to be(false)
    expect(client.color_for("employees", assignment.attendant_id)).to eq(assignment.attendant.color)
  end
end
