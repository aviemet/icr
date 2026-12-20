require "rails_helper"

RSpec.describe "ShiftNotes" do
  let(:assigned_employee) { create(:employee) }
  let(:assigned_user) { create(:user, person: assigned_employee.person) }
  let(:other_employee) { create(:employee) }
  let(:other_user) { create(:user, person: other_employee.person) }
  let(:admin_user) { create(:user, :admin) }
  let(:shift) { create(:shift, employee: assigned_employee) }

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
    it "saves a draft and submits a note for the assigned employee" do
      sign_in assigned_user

      patch shift_note_path(shift), params: { shift_note: { body: "Draft text", status: "draft" } }
      expect(response).to redirect_to(shift_path(shift))
      expect(shift.reload.shift_note.status).to eq("draft")
      expect(shift.shift_note.body).to eq("Draft text")

      patch shift_note_path(shift), params: { shift_note: { body: "Final shift narrative", status: "submitted" } }
      expect(response).to redirect_to(shift_path(shift))
      expect(shift.reload.shift_note.status).to eq("submitted")
      expect(shift.shift_note.submitted_at).to be_present
    end

    it "rejects blank body on submit" do
      sign_in assigned_user

      patch shift_note_path(shift), params: { shift_note: { body: "", status: "submitted" } }

      expect(response).to redirect_to(shift_path(shift))
      expect(shift.reload.shift_note).to be_nil
    end

    it "allows updates when the pay period is finalized" do
      shift.reload.timesheet.pay_period.update!(status: "finalized", finalized_at: Time.current)
      sign_in assigned_user

      patch shift_note_path(shift), params: { shift_note: { body: "Late edit", status: "submitted" } }

      expect(response).to redirect_to(shift_path(shift))
      expect(shift.reload.shift_note).to have_attributes(body: "Late edit", status: "submitted")
    end
  end

  describe "JSON note endpoints" do
    it "returns the note body and edit flag for the assigned employee" do
      create(:shift_note, :submitted, shift: shift, body: "Narrative text")
      sign_in assigned_user

      get shift_note_path(shift), headers: { "Accept" => "application/json" }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["shift_note"]["body"]).to eq("Narrative text")
      expect(response.parsed_body["can_edit"]).to be(true)
    end

    it "returns the note body to a client user attached to the shift" do
      create(:shift_note, :submitted, shift: shift, body: "Client visible narrative")
      client = create(:client)
      shift.calendar_event.clients << client
      sign_in create(:user, person: client.person)

      get shift_note_path(shift), headers: { "Accept" => "application/json" }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["shift_note"]["body"]).to eq("Client visible narrative")
      expect(response.parsed_body["can_edit"]).to be(false)
    end

    it "denies the JSON body to an unrelated employee" do
      create(:shift_note, :submitted, shift: shift, body: "Private narrative")
      sign_in other_user

      get shift_note_path(shift), headers: { "Accept" => "application/json" }

      expect(response).to have_http_status(:redirect)
      expect(response.body).not_to include("Private narrative")
    end

    it "saves a submitted note over JSON for the assigned employee" do
      sign_in assigned_user

      patch shift_note_path(shift), params: { shift_note: { body: "JSON narrative", status: "submitted" } }, headers: { "Accept" => "application/json" }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body["shift_note"]["status"]).to eq("submitted")
      expect(shift.reload.shift_note.body).to eq("JSON narrative")
    end
  end
end
