# frozen_string_literal: true

require "rails_helper"

RSpec.describe Calendar::Recurring::ApplyOccurrenceEdit do
  let(:client) { create(:client) }
  let(:employee) { create(:employee) }
  let(:shift_category) do
    Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category| category.system = true }
  end
  let(:starts_at) { Time.zone.parse("2026-11-16 09:00") }
  let(:ends_at) { Time.zone.parse("2026-11-16 17:00") }
  let(:pattern_attributes) { { recurring_type: :weekly, offset: 1, day_of_week: 1, end_date: Date.parse("2026-12-31") } }
  let!(:event) do
    record = Calendar::Event.new(starts_at: starts_at, ends_at: ends_at, category_id: shift_category.id)
    record.event_participants.build(participant_id: client.id, participant_type: "Client")
    create(:clients_attendant, client: client, attendant: employee, starts_at: starts_at - 1.day)
    record.build_shift(employee_id: employee.id, mileage: 8.25)
    record.recurring_patterns.build(pattern_attributes)
    record.save!
    record
  end
  let(:second_occurrence) { Time.zone.parse("2026-11-23 09:00") }

  def apply(attrs:, edit_scope:, occurrence_starts_at: nil)
    described_class.call(event, attrs: attrs, edit_scope: edit_scope, occurrence_starts_at: occurrence_starts_at)
  end

  describe "just this occurrence" do
    it "cancels the occurrence and detaches a copy with the same people and shift" do
      expect {
        apply(
          attrs: { starts_at: Time.zone.parse("2026-11-23 13:00"), ends_at: Time.zone.parse("2026-11-23 15:00") },
          edit_scope: "one",
          occurrence_starts_at: second_occurrence,
        )
      }.to change(Calendar::Event, :count).by(1)

      detached = Calendar::Event.where.not(id: event.id).order(:created_at).last
      expect(event.reload.event_exceptions.pluck(:cancelled)).to eq([second_occurrence])
      expect(detached.starts_at).to eq(Time.zone.parse("2026-11-23 13:00"))
      expect(detached.ends_at).to eq(Time.zone.parse("2026-11-23 15:00"))
      expect(detached.recurring_patterns).to be_empty
      expect(detached.event_participants.pluck(:participant_id)).to eq([client.id])
      expect(detached.shift).to have_attributes(employee_id: employee.id, mileage: 8.25)
    end

    it "keeps the occurrence's original end when only the start changes" do
      apply(attrs: { starts_at: Time.zone.parse("2026-11-23 10:00") }, edit_scope: "one", occurrence_starts_at: second_occurrence)

      detached = Calendar::Event.where.not(id: event.id).order(:created_at).last
      expect(detached.ends_at).to eq(Time.zone.parse("2026-11-23 17:00"))
    end

    it "requires the occurrence being edited" do
      expect { apply(attrs: {}, edit_scope: "one") }.to raise_error(ArgumentError, /occurrence_starts_at/)
    end
  end

  describe "this and following occurrences" do
    it "requires the occurrence being edited" do
      expect { apply(attrs: {}, edit_scope: "future") }.to raise_error(ArgumentError, /occurrence_starts_at/)
    end

    it "edits the whole series when the first occurrence is chosen" do
      expect {
        apply(attrs: { starts_at: starts_at + 1.hour, ends_at: ends_at + 1.hour }, edit_scope: "future", occurrence_starts_at: starts_at)
      }.not_to change(Calendar::Event, :count)

      expect(event.reload.starts_at).to eq(starts_at + 1.hour)
    end

    it "continues the series on the weekday of the new start" do
      apply(
        attrs: { starts_at: Time.zone.parse("2026-11-25 09:00"), ends_at: Time.zone.parse("2026-11-25 17:00") },
        edit_scope: "future",
        occurrence_starts_at: second_occurrence,
      )

      continuation = Calendar::Event.where.not(id: event.id).order(:created_at).last
      expect(continuation.recurring_patterns.sole).to have_attributes(day_of_week: 3, end_date: Date.parse("2026-12-31"))
      expect(continuation.shift.employee_id).to eq(employee.id)
      expect(continuation.event_participants.pluck(:participant_id)).to eq([client.id])
    end

    it "uses patterns supplied by the form for the continuation" do
      apply(
        attrs: {
          recurring_patterns_attributes: [{ recurring_type: "daily", offset: 2, end_date: "2026-12-10" }],
        },
        edit_scope: "future",
        occurrence_starts_at: second_occurrence,
      )

      continuation = Calendar::Event.where.not(id: event.id).order(:created_at).last
      expect(continuation.recurring_patterns.sole).to have_attributes(recurring_type: "daily", offset: 2)
      expect(event.reload.recurring_patterns.sole.end_date).to eq(Date.parse("2026-11-22"))
    end

    it "retargets a monthly day-of-month continuation to the new start day" do
      event.recurring_patterns.destroy_all
      event.recurring_patterns.create!(recurring_type: :monthly, offset: 1, day_of_month: 16, end_date: nil)
      event.reload

      apply(
        attrs: { starts_at: Time.zone.parse("2026-12-18 09:00"), ends_at: Time.zone.parse("2026-12-18 17:00") },
        edit_scope: "future",
        occurrence_starts_at: Time.zone.parse("2026-12-16 09:00"),
      )

      continuation = Calendar::Event.where.not(id: event.id).order(:created_at).last
      expect(continuation.recurring_patterns.sole.day_of_month).to eq(18)
    end

    it "retargets a monthly nth-weekday continuation to the new start's weekday and week" do
      event.recurring_patterns.destroy_all
      event.recurring_patterns.create!(recurring_type: :monthly, offset: 1, day_of_week: 1, week_of_month: 3, end_date: nil)
      event.reload

      apply(
        attrs: { starts_at: Time.zone.parse("2026-12-09 09:00"), ends_at: Time.zone.parse("2026-12-09 17:00") },
        edit_scope: "future",
        occurrence_starts_at: Time.zone.parse("2026-12-21 09:00"),
      )

      continuation = Calendar::Event.where.not(id: event.id).order(:created_at).last
      expect(continuation.recurring_patterns.sole).to have_attributes(day_of_week: 3, week_of_month: 2, day_of_month: nil)
    end

    it "retargets a yearly continuation to the new start month and day" do
      event.recurring_patterns.destroy_all
      event.recurring_patterns.create!(recurring_type: :yearly, offset: 1, month_of_year: 11, day_of_month: 16, end_date: nil)
      event.reload

      apply(
        attrs: { starts_at: Time.zone.parse("2027-12-20 09:00"), ends_at: Time.zone.parse("2027-12-20 17:00") },
        edit_scope: "future",
        occurrence_starts_at: Time.zone.parse("2027-11-16 09:00"),
      )

      continuation = Calendar::Event.where.not(id: event.id).order(:created_at).last
      expect(continuation.recurring_patterns.sole).to have_attributes(month_of_year: 12, day_of_month: 20)
    end

    it "drops an end date that falls before the continuation starts" do
      event.recurring_patterns.destroy_all
      event.recurring_patterns.create!(recurring_type: :weekly, offset: 1, day_of_week: 1, end_date: Date.parse("2026-12-01"))
      event.reload

      apply(
        attrs: { starts_at: Time.zone.parse("2026-12-14 09:00"), ends_at: Time.zone.parse("2026-12-14 17:00") },
        edit_scope: "future",
        occurrence_starts_at: second_occurrence,
      )

      continuation = Calendar::Event.where.not(id: event.id).order(:created_at).last
      expect(continuation.recurring_patterns.sole.end_date).to be_nil
    end
  end

  describe "the whole series" do
    it "moves the master by the offset between the form and the edited occurrence" do
      apply(
        attrs: { starts_at: Time.zone.parse("2026-11-23 11:00"), ends_at: Time.zone.parse("2026-11-23 19:00") },
        edit_scope: "all",
        occurrence_starts_at: second_occurrence,
      )

      expect(event.reload.starts_at).to eq(starts_at + 2.hours)
      expect(event.ends_at).to eq(ends_at + 2.hours)
    end

    it "keeps the master date for a time-only change on a recurring series" do
      apply(
        attrs: { starts_at: Time.zone.parse("2026-12-07 10:30"), ends_at: Time.zone.parse("2026-12-07 14:30") },
        edit_scope: "all",
      )

      expect(event.reload.starts_at).to eq(Time.zone.parse("2026-11-16 10:30"))
      expect(event.ends_at).to eq(Time.zone.parse("2026-11-16 14:30"))
    end

    it "uses the form times directly for a non-recurring event" do
      event.recurring_patterns.destroy_all
      event.reload

      apply(
        attrs: { starts_at: Time.zone.parse("2026-12-07 10:30"), ends_at: Time.zone.parse("2026-12-07 14:30") },
        edit_scope: "all",
      )

      expect(event.reload.starts_at).to eq(Time.zone.parse("2026-12-07 10:30"))
    end

    it "replaces the recurrence patterns when the form supplies them" do
      apply(
        attrs: { recurring_patterns_attributes: [{ recurring_type: "daily", offset: 3, end_date: "2026-12-01" }] },
        edit_scope: "all",
      )

      expect(event.reload.recurring_patterns.sole).to have_attributes(recurring_type: "daily", offset: 3)
    end

    it "removes the recurrence when the form supplies an empty pattern list" do
      apply(attrs: { recurring_patterns_attributes: [] }, edit_scope: "all")

      expect(event.reload.recurring_patterns).to be_empty
    end

    it "treats an unknown scope as the whole series" do
      apply(attrs: { name: "Renamed" }, edit_scope: "everything")

      expect(event.reload.name).to eq("Renamed")
    end
  end
end
