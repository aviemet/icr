require "rails_helper"

RSpec.describe Shift, "#service_note_status" do
  def shift_with_clients(*clients)
    event = create(:calendar_event)
    clients.each { |client| event.clients << client }
    create(:shift, calendar_event: event)
  end

  it "is missing when no note exists" do
    expect(shift_with_clients(create(:client)).service_note_status).to eq("missing")
  end

  it "stays draft until every covered client has a submitted note" do
    client = create(:client)
    other_client = create(:client)
    shift = shift_with_clients(client, other_client)
    create(:shift_note, :submitted, shift: shift, client: client)

    expect(shift.reload.service_note_status).to eq("draft")

    create(:shift_note, :submitted, shift: shift, client: other_client)
    expect(shift.reload.service_note_status).to eq("submitted")
  end

  it "counts a submitted legacy shared note for every covered client" do
    client = create(:client)
    other_client = create(:client)
    shift = shift_with_clients(client, other_client)
    legacy = build(:shift_note, :submitted, shift: shift, client: nil)
    legacy.save!(validate: false)

    expect(shift.reload.service_note_status).to eq("submitted")
  end

  it "flags a required note as missing only after the shift ends and until every client is submitted" do
    client = create(:client)
    shift = shift_with_clients(client)
    shift.update!(service_type: create(:service_type, :allows_shift_notes, requires_notes: true))
    ends_at = shift.calendar_event.ends_at

    expect(shift.service_note_required_missing?(ends_at - 1.minute)).to be(false)
    expect(shift.service_note_required_missing?(ends_at + 1.minute)).to be(true)

    create(:shift_note, :submitted, shift: shift, client: client)
    expect(shift.reload.service_note_required_missing?(ends_at + 1.minute)).to be(false)
  end

  it "uses the single client-less note on a team shift" do
    shift = shift_with_clients
    note = create(:shift_note, shift: shift, client: nil)

    expect(shift.reload.service_note_status).to eq("draft")

    note.update!(status: "submitted", attestation: true)
    expect(shift.reload.service_note_status).to eq("submitted")
  end
end
