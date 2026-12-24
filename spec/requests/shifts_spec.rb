require "rails_helper"

RSpec.describe "Shifts" do
  let(:assigned_employee) { create(:employee) }
  let(:assigned_user) { create(:user, person: assigned_employee.person) }
  let(:other_employee) { create(:employee) }
  let(:other_user) { create(:user, person: other_employee.person) }
  let(:admin_user) { create(:user, :admin) }
  let(:client) { create(:client) }
  let(:starts_at) { Time.zone.parse("2026-11-21 09:00:00") }
  let(:ends_at) { Time.zone.parse("2026-11-21 17:00:00") }
  let(:calendar_event) do
    event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
    event.clients << client
    event
  end
  let(:shift) { create(:shift, employee: assigned_employee, calendar_event: calendar_event) }

  describe "GET /shifts/:id" do
    it "renders the shift show page for the assigned employee" do
      sign_in assigned_user

      get shift_path(shift)

      expect(response).to have_http_status(:ok)
      expect(inertia.component).to eq("Shifts/Show")
      expect(inertia.props[:shift][:id]).to eq(shift.id)
    end

    it "redirects an unauthorized employee" do
      sign_in other_user

      get shift_path(shift)

      expect(response).to have_http_status(:redirect)
    end

    it "records a SensitiveAccessEvent when an admin views a shift with a persisted note" do
      note = create(:shift_note, :submitted, shift: shift)
      sign_in admin_user

      expect {
        get shift_path(shift)
      }.to change { SensitiveAccessEvent.where(action: "shift_note_show", record_id: note.id).count }.by(1)

      expect(response).to have_http_status(:ok)
    end

    it "ships one note entry per covered client, keyed to the same clients as the shift props" do
      second_client = create(:client)
      calendar_event.clients << second_client
      note = create(:shift_note, :submitted, shift: shift, client: client)
      sign_in admin_user

      get shift_path(shift)

      entries = inertia.props[:shift_notes]
      expect(entries.pluck(:client_id)).to match_array(inertia.props[:shift][:clients].pluck(:id))
      expect(entries.find { |entry| entry[:client_id] == client.id }[:shift_note][:id]).to eq(note.id)
      expect(entries.find { |entry| entry[:client_id] == second_client.id }[:shift_note][:id]).to be_nil
    end

    it "includes time-overlapping incidents, hospital visits, and client events while excluding non-overlapping ones" do
      overlapping_incident = create(:incident_report, client: client, occurred_at: starts_at + 2.hours)
      create(:incident_report, client: client, occurred_at: ends_at + 3.hours)

      overlapping_visit = Client::HospitalVisit.create!(
        client: client,
        hospital_name: "General Hospital",
        admitted_at: starts_at - 1.hour,
        discharged_at: starts_at + 3.hours,
      )
      Client::HospitalVisit.create!(
        client: client,
        hospital_name: "Past Hospital",
        admitted_at: starts_at - 2.days,
        discharged_at: starts_at - 1.day,
      )

      doctor_event = create(:calendar_event, name: "Doctor Appointment", starts_at: starts_at + 1.hour, ends_at: starts_at + 2.hours)
      doctor_event.clients << client
      other_day_event = create(:calendar_event, name: "Next Week Visit", starts_at: ends_at + 2.days, ends_at: ends_at + 2.days + 1.hour)
      other_day_event.clients << client

      sign_in admin_user

      get shift_path(shift)

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:incidents].pluck(:id)).to eq([overlapping_incident.id])
      expect(inertia.props[:hospital_visits].pluck(:id)).to eq([overlapping_visit.id])
      expect(inertia.props[:overlapping_events].pluck(:id)).to eq([doctor_event.id])
    end

    it "links the shift's attendant to their own pay period review" do
      attendant = create(:employee, :employed)
      shift = attached_shift_for(attendant)
      sign_in create(:user, person: attendant.person)

      get shift_path(shift)

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:shift][:pay_period_access]).to eq("employee_review")
    end

    it "links payroll staff to the full pay period" do
      shift = attached_shift_for(create(:employee, :employed))
      sign_in admin_user

      get shift_path(shift)

      expect(response).to have_http_status(:ok)
      expect(inertia.props[:shift][:pay_period_access]).to eq("period")
    end
  end

  def attached_shift_for(employee)
    event = create(:calendar_event, starts_at: starts_at, ends_at: ends_at)
    event.clients << client
    shift = create(:shift, employee: employee, calendar_event: event)
    PayPeriod.attach_shift!(shift)
    shift.reload
  end
end
