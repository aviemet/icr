require "rails_helper"

RSpec.describe Mar::Access do
  let(:attended_client) { create(:client) }
  let(:managed_client) { create(:client) }
  let(:other_client) { create(:client) }

  before { [attended_client, managed_client, other_client] }

  it "limits attendants to the clients they currently attend" do
    user, employee = mar_staff
    attend!(employee, attended_client)

    expect(described_class.clients(user)).to contain_exactly(attended_client)
    expect(described_class.new(user).record_for?(other_client)).to be(false)
  end

  it "limits facilitators without agency-wide access to their caseload" do
    user, employee = mar_staff
    manage!(employee, managed_client)

    expect(described_class.clients(user)).to contain_exactly(managed_client)
    expect(described_class.new(user).caseload_clients).to contain_exactly(managed_client)
  end

  it "gives titles with index access every client" do
    user, = mar_staff(title: "Facilitator")

    expect(described_class.new(user)).to be_agency_wide
    expect(described_class.clients(user)).to include(attended_client, managed_client, other_client)
  end

  it "shows a client user only their own record and never lets them record" do
    person = create(:person)
    client = create(:client, person:)
    user = create(:user, person:)

    expect(described_class.clients(user)).to contain_exactly(client)
    expect(described_class.new(user).record_for?(client)).to be(false)
  end

  it "scopes administration records through the same client set" do
    user, employee = mar_staff
    attend!(employee, attended_client)
    visible = create(:mar_administration, prescription: create(:prescription, client: attended_client))
    create(:mar_administration, prescription: create(:prescription, client: other_client))

    expect(Pundit.policy_scope!(user, Mar::Administration)).to contain_exactly(visible)
  end
end
