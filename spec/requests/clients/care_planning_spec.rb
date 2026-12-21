require "rails_helper"

RSpec.describe "Clients Care Planning" do
  let(:admin) { create(:user, :admin) }
  let(:client) { create(:client) }

  before { sign_in admin }

  it "manages ISPs, service logs, SOP guide, and appointments and exposes them on client show" do
    template = IspTemplate.create!(name: "Annual ISP", review_cadence: :quarterly)
    template.isp_template_objectives.create!(title: "Morning Routine", category: "Daily Living", position: 0)

    post client_isps_path(client), params: {
      isp: {
        isp_template_id: template.id,
        title: "2026 Annual ISP",
        status: "active",
        starts_on: "2026-01-01",
        review_cadence: "quarterly",
      },
    }
    expect(response).to redirect_to(client_path(client, tab: "care", section: "isp"))
    expect(client.isps.count).to eq(1)
    expect(client.isps.first.objectives.pluck(:title)).to eq(["Morning Routine"])

    post client_service_logs_path(client), params: {
      service_log: {
        log_type: "client_connect",
        occurred_on: "2026-02-15",
        title: "Monthly Check-In",
        status: "completed",
        summary: "All supports on track.",
      },
    }
    expect(response).to redirect_to(client_path(client, tab: "care", section: "service_planning"))
    expect(client.service_logs.count).to eq(1)

    patch client_sop_guide_path(client), params: {
      sop_guide: {
        reviewed_on: "2026-02-01",
        routines: "Wake at 7am",
        transfers: "2-person Hoyer lift",
        devices: "CPAP nightly",
        emergency_packs: "Hall closet red bag",
      },
    }
    expect(response).to redirect_to(client_path(client, tab: "care", section: "service_planning"))
    expect(client.reload.sop_guide.transfers).to eq("2-person Hoyer lift")

    doctor = create(:doctor)
    incident = create(:incident_report, client: client)

    post client_appointments_path(client), params: {
      appointment: {
        appointment_at: "2026-03-10T14:00:00Z",
        status: "completed",
        doctor_id: doctor.id,
        incident_report_id: incident.id,
        staff_reason: "Follow-up after fall",
        clinician_findings: "No fracture, monitor mobility",
      },
    }
    expect(response).to redirect_to(client_path(client, tab: "medical", section: "appointments"))
    appointment = client.appointments.first
    expect(appointment.doctor).to eq(doctor)
    expect(appointment.incident_report).to eq(incident)

    get client_path(client)
    expect(response).to have_http_status(:ok)
  end
end
