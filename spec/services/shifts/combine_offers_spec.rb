require "rails_helper"

RSpec.describe Shifts::CombineOffers do
  let(:client) { create(:client) }
  let(:employee) { create(:employee, :employed) }
  let(:service_type) { ServiceType.find_by(slug: "regular") || create(:service_type, :system) }

  before do
    Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
    create(:clients_attendant, client: client, attendant: employee)
  end

  def create_assigned_shift(starts_at:, ends_at:, employee: self.employee, service_type: self.service_type, clients: [client])
    event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
    clients.each { |participant| create(:event_participant, calendar_event: event, participant: participant) }
    create(:shift, calendar_event: event, employee: employee, service_type: service_type)
  end

  it "offers to combine abutting shifts with the same employee, clients, and shift type" do
    earlier = create_assigned_shift(
      starts_at: Time.zone.local(2030, 1, 7, 8),
      ends_at: Time.zone.local(2030, 1, 7, 12),
    )
    later = create_assigned_shift(
      starts_at: Time.zone.local(2030, 1, 7, 12),
      ends_at: Time.zone.local(2030, 1, 7, 16),
    )

    offers = described_class.for_shift(earlier)
    expect(offers.map { |offer| [offer.earlier_shift_id, offer.later_shift_id] }).to eq([[earlier.id, later.id]])
  end

  it "offers an abutting pair when another attendant's shift starts between them" do
    other_employee = create(:employee, :employed)
    create(:clients_attendant, client: client, attendant: other_employee)
    earlier = create_assigned_shift(
      starts_at: Time.zone.local(2030, 1, 7, 8),
      ends_at: Time.zone.local(2030, 1, 7, 12),
    )
    create_assigned_shift(
      starts_at: Time.zone.local(2030, 1, 7, 9),
      ends_at: Time.zone.local(2030, 1, 7, 13),
      employee: other_employee,
    )
    later = create_assigned_shift(
      starts_at: Time.zone.local(2030, 1, 7, 12),
      ends_at: Time.zone.local(2030, 1, 7, 16),
    )

    offers = described_class.for_clients([client])
    expect(offers.map { |offer| [offer.earlier_shift_id, offer.later_shift_id] }).to eq([[earlier.id, later.id]])
  end

  it "does not offer a combine when the shift type differs" do
    overnight = ServiceType.find_by(slug: "overnight") || create(:service_type, slug: "overnight", name: "Overnight")
    earlier = create_assigned_shift(
      starts_at: Time.zone.local(2030, 1, 7, 14),
      ends_at: Time.zone.local(2030, 1, 7, 22),
    )
    create_assigned_shift(
      starts_at: Time.zone.local(2030, 1, 7, 22),
      ends_at: Time.zone.local(2030, 1, 8, 6),
      service_type: overnight,
    )

    expect(described_class.for_shift(earlier)).to be_empty
  end

  it "rewrites the earlier shift and removes the later shift when combined" do
    earlier = create_assigned_shift(
      starts_at: Time.zone.local(2030, 1, 7, 8),
      ends_at: Time.zone.local(2030, 1, 7, 12),
    )
    later = create_assigned_shift(
      starts_at: Time.zone.local(2030, 1, 7, 12),
      ends_at: Time.zone.local(2030, 1, 7, 16),
    )

    expect(Shifts::Combine.call(earlier: earlier, later: later)).to be(true)
    expect(Shift.exists?(later.id)).to be(false)
    expect(earlier.calendar_event.reload.ends_at).to eq(Time.zone.local(2030, 1, 7, 16))
  end
end
