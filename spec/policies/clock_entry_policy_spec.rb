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

  it "shows directors every entry except their own in the review queue" do
    director_user, director = mar_staff(title: "Attendant")
    director.job_title.add_role(:index, Timesheet)
    others = ClockEntry.create!(shift: create(:shift), employee: create(:employee), clocked_in_at: 2.hours.ago)
    own = ClockEntry.create!(shift: create(:shift, employee: director), employee: director, clocked_in_at: 2.hours.ago)
    user = User.find(director_user.id)

    expect(described_class::ReviewScope.new(user, ClockEntry).resolve).to contain_exactly(others)
    expect(described_class.new(user, others).reconcile?).to be(true)
    expect(described_class.new(user, own).reconcile?).to be(false)
  end

  it "drops access when the facilitator's caseload assignment has ended" do
    facilitator = create(:employee)
    client = create(:client)
    ClientsManager.create!(client: client, manager: facilitator, starts_at: 1.year.ago, ends_at: 1.day.ago)
    shift = create(:shift, employee: create(:employee), calendar_event: create(:calendar_event, clients: [client]))
    entry = ClockEntry.create!(shift: shift, employee: shift.employee, clocked_in_at: 2.hours.ago)
    user = create(:user, person: facilitator.person)

    expect(described_class::Scope.new(user, ClockEntry).resolve).to be_empty
    expect(described_class.new(user, entry).reconcile?).to be(false)
    expect(described_class.new(user, ClockEntry).review?).to be(false)
  end
end
