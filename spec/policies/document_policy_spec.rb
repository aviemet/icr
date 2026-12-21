require "rails_helper"

RSpec.describe DocumentPolicy, type: :policy do
  it "allows download when the user can show the parent client" do
    admin = create(:user, :admin)
    document = create(:document)

    expect(described_class.new(admin, document).download?).to be(true)
    expect(described_class.new(admin, document).update?).to be(true)
  end

  it "denies download when the user cannot show the parent" do
    user = create(:user)
    document = create(:document)

    expect(described_class.new(user, document).download?).to be(false)
    expect(described_class.new(user, document).update?).to be(false)
  end

  it "authorizes an identification document through the owning employee" do
    admin = create(:user, :admin)
    employee = create(:employee)
    identification = create(:identification, identificationable: employee)
    document = create(:document, documentable: identification, title: "id-scan.pdf")

    expect(described_class.new(admin, document).download?).to be(true)
  end

  it "authorizes a natural support document through the owning client" do
    client = create(:client)
    support_contact = create(:client_support_contact, client: client)
    document = create(:document, documentable: support_contact)
    attendant = create(:employee, :employed)
    create(:clients_attendant, client: client, attendant: attendant)
    attendant_user = create(:user, person: attendant.person)

    expect(described_class.new(attendant_user, document).download?).to be(true)
    expect(described_class.new(attendant_user, document).update?).to be(false)
    expect(described_class.new(create(:user), document).download?).to be(false)
  end
end
