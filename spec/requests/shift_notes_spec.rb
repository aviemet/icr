require "rails_helper"

RSpec.describe "ShiftNotes" do
  let(:assigned_employee) { create(:employee) }
  let(:assigned_user) { create(:user, person: assigned_employee.person) }
  let(:other_employee) { create(:employee) }
  let(:other_user) { create(:user, person: other_employee.person) }
  let(:admin_user) { create(:user, :admin) }
  let(:client) { create(:client) }
  let(:shift) do
    event = create(:calendar_event)
    event.clients << client
    create(:shift, employee: assigned_employee, calendar_event: event)
  end
  let(:submit_params) do
    {
      body: "Assisted with lunch and a community walk.",
      client_response: "Engaged and cheerful.",
      concern_reported: false,
      status: "submitted",
      attestation: true,
    }
  end

  describe "GET /shifts/:shift_id/note" do
    it "redirects HTML requests to the shift details page for the assigned employee" do
      sign_in assigned_user

      get shift_note_path(shift)

      expect(response).to redirect_to(shift_path(shift))
    end

    it "redirects an unauthorized employee" do
      sign_in other_user

      get shift_note_path(shift)

      expect(response).to have_http_status(:redirect)
    end

    it "records a SensitiveAccessEvent when an admin views a persisted note over JSON" do
      note = create(:shift_note, :submitted, shift: shift)
      sign_in admin_user

      expect {
        get shift_note_path(shift), headers: { "Accept" => "application/json" }
      }.to change { SensitiveAccessEvent.where(action: "shift_note_show", record_id: note.id).count }.by(1)

      expect(response).to have_http_status(:ok)
    end
  end

  describe "PATCH /shifts/:shift_id/note" do
    it "saves a draft and submits a structured note for the assigned employee" do
      sign_in assigned_user

      patch shift_note_path(shift), params: { shift_note: { body: "Draft text", status: "draft" } }
      expect(response).to redirect_to(shift_path(shift))
      expect(shift.reload.shift_notes.sole).to have_attributes(status: "draft", body: "Draft text", client_id: client.id)

      patch shift_note_path(shift), params: { shift_note: submit_params }
      expect(response).to redirect_to(shift_path(shift))
      expect(shift.reload.shift_notes.sole).to have_attributes(status: "submitted", client_response: "Engaged and cheerful.")
      expect(shift.shift_notes.sole.submitted_at).to be_present
    end

    it "rejects submission without attestation when the agency requires it" do
      Setting.service_note_attestation_required = true
      sign_in assigned_user

      patch shift_note_path(shift), params: { shift_note: submit_params.merge(attestation: false) }

      expect(response).to redirect_to(shift_path(shift))
      expect(shift.reload.shift_notes).to be_empty
    end

    it "submits without attestation when the agency does not require it" do
      sign_in assigned_user

      patch shift_note_path(shift), params: { shift_note: submit_params.except(:attestation) }

      expect(response).to redirect_to(shift_path(shift))
      expect(shift.reload.shift_notes.sole.status).to eq("submitted")
    end

    it "locks a submitted note against attendant edits, including after finalization" do
      create(:shift_note, :submitted, shift: shift, body: "Original narrative")
      shift.reload.timesheet.pay_period.update!(status: "finalized", finalized_at: Time.current)
      sign_in assigned_user

      patch shift_note_path(shift), params: { shift_note: submit_params.merge(body: "Late edit") }

      expect(response).to have_http_status(:redirect)
      expect(shift.reload.shift_notes.sole.body).to eq("Original narrative")
    end

    it "accepts a late submission and flags it" do
      shift.calendar_event.update!(starts_at: 5.days.ago, ends_at: 5.days.ago + 4.hours)
      sign_in assigned_user

      patch shift_note_path(shift), params: { shift_note: submit_params }, headers: { "Accept" => "application/json" }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["shift_note"]["submitted_late"]).to be(true)
    end
  end

  describe "shared household shifts" do
    let(:other_client) { create(:client) }

    before { shift.calendar_event.clients << other_client }

    it "writes a separate note per client" do
      sign_in assigned_user

      patch shift_note_path(shift), params: { shift_note: submit_params.merge(client_id: client.id) }, headers: { "Accept" => "application/json" }
      patch shift_note_path(shift), params: { shift_note: submit_params.merge(client_id: other_client.id, body: "Second client") }, headers: { "Accept" => "application/json" }

      expect(shift.reload.shift_notes.map(&:client_id)).to contain_exactly(client.id, other_client.id)
      expect(shift.service_note_status).to eq("submitted")
    end

    it "returns only the signed-in client's own note to a client user" do
      create(:shift_note, :submitted, shift: shift, client: client, body: "Own narrative")
      create(:shift_note, :submitted, shift: shift, client: other_client, body: "Housemate narrative")
      sign_in create(:user, person: client.person)

      get shift_note_path(shift), headers: { "Accept" => "application/json" }

      notes = response.parsed_body["notes"]
      expect(notes.pluck("client_id")).to eq([client.id])
      expect(response.body).not_to include("Housemate narrative")
      expect(notes.first["can_edit"]).to be(false)
    end
  end

  describe "JSON note endpoints" do
    it "returns the note entries and edit flag for the assigned employee" do
      create(:shift_note, shift: shift, body: "Narrative text")
      sign_in assigned_user

      get shift_note_path(shift), headers: { "Accept" => "application/json" }

      expect(response).to have_http_status(:ok)
      entry = response.parsed_body["notes"].sole
      expect(entry["shift_note"]["body"]).to eq("Narrative text")
      expect(entry["can_edit"]).to be(true)
      expect(entry["attestation_required"]).to be(false)
    end

    it "reports the agency attestation setting on each entry" do
      Setting.service_note_attestation_required = true
      sign_in assigned_user

      get shift_note_path(shift), headers: { "Accept" => "application/json" }

      expect(response.parsed_body["notes"].pluck("attestation_required")).to eq([true])
    end

    it "denies the JSON body to an unrelated employee" do
      create(:shift_note, :submitted, shift: shift, body: "Private narrative")
      sign_in other_user

      get shift_note_path(shift), headers: { "Accept" => "application/json" }

      expect(response).to have_http_status(:redirect)
      expect(response.body).not_to include("Private narrative")
    end
  end
end
