# frozen_string_literal: true

require "rails_helper"

RSpec.describe Shifts::AssigneeEligibility do
  def shift_event(client:, employee: nil, support_contact: nil)
    event = Calendar::Event.new(
      starts_at: 1.day.from_now,
      ends_at: 1.day.from_now + 8.hours,
      category_id: Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category|
        category.system = true
      }.id,
    )
    event.event_participants.build(participant: client)
    event.build_shift(
      employee: employee,
      support_contact: support_contact,
      service_type: ServiceType.find_by(slug: "regular") || create(:service_type, :system),
    )
    event
  end

  it "rejects an employee who is not assigned to the client" do
    client = create(:client)
    employee = create(:employee, :employed)
    event = shift_event(client: client, employee: employee)

    expect(event).not_to be_valid
    expect(event.errors[:base]).to include(I18n.t("shifts.errors.assignee_not_allowed"))
  end

  it "allows a current attendant" do
    client = create(:client)
    employee = create(:employee, :employed)
    create(:clients_attendant, client: client, attendant: employee, starts_at: 1.day.ago)
    event = shift_event(client: client, employee: employee)

    expect(event).to be_valid
  end

  it "allows a current backup" do
    client = create(:client)
    employee = create(:employee, :employed)
    create(:clients_attendant, client: client, attendant: employee, starts_at: 1.day.ago, role: :backup)
    event = shift_event(client: client, employee: employee)

    expect(event).to be_valid
  end

  it "allows the current facilitator" do
    client = create(:client)
    employee = create(:employee, :employed)
    create(:clients_manager, client: client, manager: employee, starts_at: 1.day.ago)
    event = shift_event(client: client, employee: employee)

    expect(event).to be_valid
  end

  it "allows a current director on a client they are not assigned to" do
    client = create(:client)
    director = create(:employee, :employed)
    director.assign_job_title(Employee::JobTitle.find_by!(slug: "director"))
    director.reload
    event = shift_event(client: client, employee: director)

    expect(event).to be_valid
  end

  it "saves natural support with no employee and keeps the shift covered" do
    client = create(:client)
    support_contact = create(:client_support_contact, client: client)
    event = shift_event(client: client, support_contact: support_contact)

    expect(event.save).to be(true)
    shift = event.shift.reload
    expect(shift.employee_id).to be_nil
    expect(shift.support_contact_id).to eq(support_contact.id)
    expect(shift).not_to be_open
    expect(Shift.open).not_to include(shift)
  end

  it "rejects a support contact from another client" do
    client = create(:client)
    other_contact = create(:client_support_contact)
    event = shift_event(client: client, support_contact: other_contact)

    expect(event).not_to be_valid
    expect(event.errors[:base]).to include(I18n.t("shifts.errors.support_contact_not_on_client"))
  end

  it "rejects an employee and a support contact together" do
    client = create(:client)
    employee = create(:employee, :employed)
    create(:clients_attendant, client: client, attendant: employee, starts_at: 1.day.ago)
    support_contact = create(:client_support_contact, client: client)
    event = shift_event(client: client, employee: employee, support_contact: support_contact)

    expect(event).not_to be_valid
    expect(event.errors[:base]).to include(I18n.t("shifts.errors.one_assignee"))
  end

  it "allows an open shift" do
    client = create(:client)
    event = shift_event(client: client)

    expect(event).to be_valid
    expect(event.shift).to be_open
  end
end
