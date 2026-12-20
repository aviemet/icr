require "rails_helper"

# == Schema Information
#
# Table name: shift_notes
#
#  id           :uuid             not null, primary key
#  body         :text
#  status       :string           default("draft"), not null
#  submitted_at :datetime
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  shift_id     :uuid             not null
#
# Indexes
#
#  index_shift_notes_on_shift_id  (shift_id) UNIQUE
#  index_shift_notes_on_status    (status)
#
# Foreign Keys
#
#  fk_rails_...  (shift_id => shifts.id)
#
RSpec.describe ShiftNote do
  describe "validations" do
    it "allows a draft note with a blank body" do
      note = build(:shift_note, status: "draft", body: "")

      expect(note).to be_valid
    end

    it "requires a body when submitted" do
      note = build(:shift_note, status: "submitted", body: "")

      expect(note).not_to be_valid
      expect(note.errors[:body]).to be_present
    end

    it "enforces one note per shift" do
      existing = create(:shift_note)
      duplicate = build(:shift_note, shift: existing.shift)

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:shift_id]).to be_present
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

      note.update!(status: "submitted", body: "Completed shift tasks.")
      expect(note.submitted_at).to be_present

      note.update!(status: "draft")
      expect(note.submitted_at).to be_nil
    end
  end

  describe "encryption and audit" do
    it "encrypts the body at rest" do
      note = create(:shift_note, body: "Confidential shift observation")
      raw_body = described_class.connection.select_value(
        described_class.sanitize_sql_array(["SELECT body FROM shift_notes WHERE id = ?", note.id]),
      )

      expect(raw_body).not_to eq("Confidential shift observation")
      expect(note.reload.body).to eq("Confidential shift observation")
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
