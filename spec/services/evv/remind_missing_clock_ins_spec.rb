require "rails_helper"

RSpec.describe Evv::RemindMissingClockIns do
  include_context "with frozen time"

  let(:attendant) { create(:employee, :employed) }
  let(:client) { create(:client) }
  let(:facilitator) { create(:employee, :employed) }
  let!(:attendant_user) { create(:user, person: attendant.person) }
  let!(:facilitator_user) { create(:user, person: facilitator.person) }

  before do
    Flipper.enable(:evv_clock)
    create(:clients_manager, manager: facilitator, client: client, starts_at: 1.year.ago)
  end

  def started_shift(minutes_ago, for_client: client)
    starts_at = minutes_ago.minutes.ago
    create_shift_event(employee: attendant, client: for_client, starts_at: starts_at, ends_at: starts_at + 3.hours).shift
  end

  def notified
    Notification.where(kind: "clock_in_missing").pluck(:user_id)
  end

  it "reminds the employee at 15 minutes and the facilitator at 30, once each" do
    started_shift(14)
    described_class.call
    expect(notified).to be_empty

    travel_to(1.minute.from_now)
    2.times { described_class.call }
    expect(notified).to eq([attendant_user.id])

    travel_to(15.minutes.from_now)
    2.times { described_class.call }
    expect(notified).to contain_exactly(attendant_user.id, facilitator_user.id)
    expect(Notification.find_by(user: facilitator_user).href).to eq("/clients/#{client.slug}/schedule")
  end

  it "stays quiet for clocked shifts, team shifts, old shifts, and a disabled feature" do
    clocked = started_shift(40)
    ClockEntry.create!(shift: clocked, employee: attendant, clocked_in_at: 40.minutes.ago)
    described_class.call
    expect(notified).to be_empty

    clocked.clock_entry.delete
    clocked.calendar_event.update!(starts_at: 3.hours.ago)
    described_class.call
    expect(notified).to be_empty

    clocked.calendar_event.update!(starts_at: 40.minutes.ago)
    Flipper.disable(:evv_clock)
    described_class.call
    expect(notified).to be_empty

    Flipper.enable(:evv_clock)
    clocked.calendar_event.event_participants.delete_all
    described_class.call
    expect(notified).to be_empty
  end
end
