require "rails_helper"

RSpec.describe ClockEntryPolicy do
  it "scopes attendants to their own clock entries and facilitators to their managed clients" do
    attendant = create(:employee)
    attendant_user = create(:user, person: attendant.person)
    other_employee = create(:employee)
    facilitator = create(:employee)
    facilitator_user = create(:user, person: facilitator.person)
    client = create(:client)
    ClientsManager.create!(client: client, manager: facilitator)

    own_shift = create(:shift, employee: attendant)
    managed_shift = create(:shift, employee: other_employee, calendar_event: create(:calendar_event, clients: [client]))

    own_entry = ClockEntry.create!(shift: own_shift, employee: attendant, clocked_in_at: 2.hours.ago, status: "clocked_in")
    managed_entry = ClockEntry.create!(shift: managed_shift, employee: other_employee, clocked_in_at: 2.hours.ago,
      status: "needs_review",)

    expect(described_class::Scope.new(attendant_user, ClockEntry).resolve).to contain_exactly(own_entry)
    expect(described_class::Scope.new(facilitator_user, ClockEntry).resolve).to contain_exactly(managed_entry)
    expect(described_class.new(facilitator_user, managed_entry).reconcile?).to be(true)
    expect(described_class.new(attendant_user, own_entry).reconcile?).to be(false)
  end

  it "lets facilitators and admins open the review queue while attendants cannot" do
    attendant_user, = mar_staff(title: "Attendant")
    facilitator = create(:employee)
    ClientsManager.create!(client: create(:client), manager: facilitator)
    admin = create(:user)
    admin.add_role(:admin)

    expect(described_class.new(attendant_user, ClockEntry).review?).to be(false)
    expect(described_class.new(create(:user, person: facilitator.person), ClockEntry).review?).to be(true)
    expect(described_class.new(admin, ClockEntry).review?).to be(true)
    expect(described_class.new(nil, ClockEntry).review?).to be(false)
  end
end
