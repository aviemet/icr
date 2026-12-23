require "rails_helper"

# == Schema Information
#
# Table name: shift_notes
#
#  id               :uuid             not null, primary key
#  body             :text
#  client_response  :text
#  concern_reported :boolean          default(FALSE), not null
#  follow_up_notes  :text
#  status           :string           default("draft"), not null
#  submitted_at     :datetime
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#  client_id        :uuid
#  shift_id         :uuid             not null
#
# Indexes
#
#  index_shift_notes_on_client_id                (client_id)
#  index_shift_notes_on_shift_id                 (shift_id)
#  index_shift_notes_on_shift_id_and_client_id   (shift_id,client_id) UNIQUE
#  index_shift_notes_on_shift_id_without_client  (shift_id) UNIQUE WHERE (client_id IS NULL)
#  index_shift_notes_on_status                   (status)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (shift_id => shifts.id)
#
RSpec.describe ShiftNote do
  def shift_with_clients(*clients, starts_at: Time.zone.parse("2026-11-21 09:00"), ends_at: Time.zone.parse("2026-11-21 17:00"))
    event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
    clients.each { |client| event.clients << client }
    create(:shift, calendar_event: event)
  end

  describe "validations" do
    it "allows a draft note with blank narrative fields" do
      note = build(:shift_note, status: "draft", body: "", client_response: "")

      expect(note).to be_valid
    end

    it "requires services provided and client response when submitted" do
      note = build(:shift_note, status: "submitted", body: "", client_response: "")

      expect(note).not_to be_valid
      expect(note.errors[:body]).to be_present
      expect(note.errors[:client_response]).to be_present
      expect(note.errors[:attestation]).to be_empty
    end

    it "requires attestation on submission only when the agency setting is on" do
      note = build(:shift_note, status: "submitted")
      expect(note).to be_valid

      Setting.service_note_attestation_required = true
      expect(note).not_to be_valid
      expect(note.errors[:attestation]).to be_present

      note.attestation = true
      expect(note).to be_valid
    end

    it "saves drafts without attestation when the agency setting is on" do
      Setting.service_note_attestation_required = true

      expect(build(:shift_note, status: "draft")).to be_valid
    end

    it "requires follow-up notes when a concern is reported" do
      note = build(:shift_note, :submitted, concern_reported: true, follow_up_notes: "")

      expect(note).not_to be_valid
      expect(note.errors[:follow_up_notes]).to be_present

      note.follow_up_notes = "Notify facilitator about heel redness."
      expect(note).to be_valid
    end

    it "keeps one note per client on a shared shift" do
      client = create(:client)
      other_client = create(:client)
      shift = shift_with_clients(client, other_client)
      create(:shift_note, shift: shift, client: client)

      expect(build(:shift_note, shift: shift, client: other_client)).to be_valid
      duplicate = build(:shift_note, shift: shift, client: client)
      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:client_id]).to be_present
    end

    it "rejects a client who is not on the shift" do
      shift = shift_with_clients(create(:client))
      note = build(:shift_note, shift: shift, client: create(:client))

      expect(note).not_to be_valid
      expect(note.errors[:client_id]).to be_present
    end

    it "requires a client on create when the shift has clients" do
      shift = shift_with_clients(create(:client))
      note = build(:shift_note, shift: shift, client: nil)

      expect(note).not_to be_valid
      expect(note.errors[:client_id]).to be_present
    end

    it "allows one client-less note on a client-less shift" do
      shift = create(:shift)
      create(:shift_note, shift: shift, client: nil)

      expect(build(:shift_note, shift: shift, client: nil)).not_to be_valid
    end

    it "rejects unknown statuses" do
      note = build(:shift_note, status: "archived")

      expect(note).not_to be_valid
      expect(note.errors[:status]).to be_present
    end
  end

  describe "status timestamps" do
    it "stamps submitted_at when submitted and clears it when reverted to draft" do
      note = create(:shift_note, status: "draft", submitted_at: nil)
      expect(note.submitted_at).to be_nil

      note.update!(status: "submitted", body: "Completed shift tasks.", attestation: true)
      expect(note.submitted_at).to be_present

      note.update!(status: "draft")
      expect(note.submitted_at).to be_nil
    end
  end

  describe "#submitted_late?" do
    it "flags submissions after the day following the shift end in the agency time zone" do
      shift = shift_with_clients(create(:client))
      deadline = shift.ends_at.in_time_zone(Mar.time_zone).to_date.next_day.in_time_zone(Mar.time_zone).end_of_day

      on_time = build(:shift_note, :submitted, shift: shift, submitted_at: deadline)
      late = build(:shift_note, :submitted, shift: shift, submitted_at: deadline + 1.second)

      expect(on_time.submitted_late?).to be(false)
      expect(late.submitted_late?).to be(true)
    end
  end

  describe "encryption and audit" do
    it "encrypts narrative fields at rest" do
      note = create(:shift_note, body: "Confidential shift observation", client_response: "Private response")
      raw = described_class.connection.select_one(
        described_class.sanitize_sql_array(["SELECT body, client_response FROM shift_notes WHERE id = ?", note.id]),
      )

      expect(raw["body"]).not_to eq("Confidential shift observation")
      expect(raw["client_response"]).not_to eq("Private response")
      expect(note.reload.client_response).to eq("Private response")
    end

    it "records PaperTrail versions on changes" do
      PaperTrail.request(enabled: true) do
        note = create(:shift_note, body: "Initial draft")
        note.update!(body: "Updated draft")

        expect(note.versions.count).to be >= 2
      end
    end
  end
end
