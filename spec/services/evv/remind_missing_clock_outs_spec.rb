require "rails_helper"

RSpec.describe Evv::RemindMissingClockOuts do
  include_context "with frozen time"

  let(:attendant) { create(:employee, :employed) }
  let(:client) { create(:client) }
  let!(:attendant_user) { create(:user, person: attendant.person) }

  def open_entry(ended:)
    shift = create_shift_event(employee: attendant, client: client, starts_at: ended - 3.hours, ends_at: ended).shift
    ClockEntry.create!(shift: shift, employee: attendant, clocked_in_at: ended - 3.hours)
  end

  before { Flipper.enable(:evv_clock) }

  it "sends the attendant to the clock and the facilitator to the entry, once" do
    facilitator = create(:employee, :employed)
    facilitator_user = create(:user, person: facilitator.person)
    create(:clients_manager, manager: facilitator, client: client, starts_at: 1.year.ago)
    entry = open_entry(ended: 31.minutes.ago)

    2.times { described_class.call }

    expect(Notification.where(kind: "clock_out_missing").pluck(:user_id, :href)).to contain_exactly(
      [attendant_user.id, "/clock"],
      [facilitator_user.id, "/evv?entry=#{entry.id}"],
    )
  end

  it "waits out the grace period and stays quiet while the feature is off" do
    entry = open_entry(ended: 29.minutes.ago)
    described_class.call
    expect(Notification.where(kind: "clock_out_missing")).to be_empty

    entry.shift.calendar_event.update!(ends_at: 40.minutes.ago)
    Flipper.disable(:evv_clock)
    described_class.call
    expect(Notification.where(kind: "clock_out_missing")).to be_empty
  end
end
