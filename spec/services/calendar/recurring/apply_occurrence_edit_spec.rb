# frozen_string_literal: true

require "rails_helper"

RSpec.describe Calendar::Recurring::ApplyOccurrenceEdit do
  let(:client) { create(:client) }
  let(:employee) { create(:employee) }
  let(:support_contact) { create(:client_support_contact, client: client) }
  let(:other_category) {
    Category.type("Calendar::Event").find_or_create_by!(name: "Other") { |category| category.system = true }
  }
  let(:starts_at) { Time.zone.parse("2026-11-16 09:00") }
  let(:ends_at) { Time.zone.parse("2026-11-16 17:00") }
  let!(:event) do
    record = Calendar::Event.new(
      name: "Meeting",
      starts_at: starts_at,
      ends_at: ends_at,
      category_id: other_category.id,
    )
    record.event_participants.build(participant_id: client.id, participant_type: "Client")
    record.notes = "Original notes"
    record.recurring_patterns.build(
      recurring_type: :weekly,
      offset: 1,
      day_of_week: 1,
      end_date: Date.parse("2026-12-31"),
    )
    record.save!
    record
  end

  it "splits the series for future edits" do
    occurrence = Time.zone.parse("2026-11-23 09:00")

    expect {
      described_class.call(
        event,
        attrs: {
          starts_at: Time.zone.parse("2026-11-23 11:00"),
          ends_at: Time.zone.parse("2026-11-23 19:00"),
        },
        edit_scope: "future",
        occurrence_starts_at: occurrence,
      )
    }.to change(Calendar::Event, :count).by(1)

    event.reload
    expect(event.recurring_patterns.sole.end_date).to eq(Date.parse("2026-11-22"))

    continuation = Calendar::Event.where.not(id: event.id).order(:created_at).last
    expect(continuation.starts_at).to eq(Time.zone.parse("2026-11-23 11:00"))
    expect(continuation.recurring_patterns.sole.day_of_week).to eq(occurrence.wday)
    expect(continuation.notes).to eq("Original notes")
  end

  it "shifts the whole series when all is chosen with a date change" do
    occurrence = Time.zone.parse("2026-11-23 09:00")

    described_class.call(
      event,
      attrs: {
        starts_at: Time.zone.parse("2026-11-25 10:00"),
        ends_at: Time.zone.parse("2026-11-25 18:00"),
      },
      edit_scope: "all",
      occurrence_starts_at: occurrence,
    )

    event.reload
    expect(event.starts_at).to eq(Time.zone.parse("2026-11-18 10:00"))
    expect(event.ends_at).to eq(Time.zone.parse("2026-11-18 18:00"))
  end

  it "keeps one participant row per client when an all-scope edit resubmits the participants" do
    2.times do
      described_class.call(
        event,
        attrs: {
          starts_at: event.starts_at,
          ends_at: event.ends_at,
          event_participants_attributes: [{ participant_type: "Client", participant_id: client.id }],
        },
        edit_scope: "all",
      )
    end

    expect(event.reload.event_participants.pluck(:participant_id)).to eq([client.id])
  end

  it "preserves notes when detaching one occurrence" do
    occurrence = Time.zone.parse("2026-11-23 09:00")

    described_class.call(
      event,
      attrs: {
        starts_at: Time.zone.parse("2026-11-23 10:00"),
        ends_at: Time.zone.parse("2026-11-23 18:00"),
      },
      edit_scope: "one",
      occurrence_starts_at: occurrence,
    )

    detached = Calendar::Event.where.not(id: event.id).order(:created_at).last
    expect(detached.notes).to eq("Original notes")
    expect(detached.shift).to be_nil
  end

  it "clears a shift's approval and override rows when its time changes" do
    shift_event = create(:calendar_event, starts_at: starts_at + 1.week, ends_at: ends_at + 1.week)
    shift = create(:shift, employee: employee, calendar_event: shift_event)
    slot = shift_event.starts_at
    ShiftOccurrenceApproval.approve!(shift: shift, occurrence_starts_at: slot)
    ShiftOccurrenceOverride.set_mileage!(shift: shift, occurrence_starts_at: slot, mileage: 5)

    described_class.call(
      shift_event,
      attrs: { starts_at: slot + 1.hour, ends_at: shift_event.ends_at + 1.hour },
      edit_scope: "all",
    )

    expect(shift.occurrence_approvals.reload).to be_empty
    expect(shift.occurrence_overrides.reload).to be_empty
  end
end
