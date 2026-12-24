require "rails_helper"

RSpec.describe Mar::MonitorDoses do
  let(:zone) { ActiveSupport::TimeZone["America/Los_Angeles"] }
  let(:day) { zone.today + 1 }
  let(:client) { create(:client) }
  let(:attendant) { mar_staff }
  let(:facilitator) { mar_staff(title: "Facilitator") }
  let(:on_call_staff) { mar_staff(title: "Facilitator") }
  let(:on_call_user) { on_call_staff.first }
  let(:prescription) { scheduled_prescription(client:) }
  let!(:dose) do
    create(:mar_dose, schedule: prescription.mar_schedules.first, due_at: at(8), window_starts_at: at(7), window_ends_at: at(9))
  end

  def at(hour, minute = 0)
    zone.local(day.year, day.month, day.day, hour, minute)
  end

  def monitor_at(time)
    travel_to(time) { described_class.call }
  end

  def notified_users(kind)
    Notification.where(subject: dose, kind:).map(&:user)
  end

  before do
    Setting.mar_missed_after_minutes = 60
    Setting.mar_escalate_on_call_minutes = 30
    create_shift_event(employee: attendant.last, client:, starts_at: at(6), ends_at: at(14))
    manage!(facilitator.last, client)
    set_notification_recipients("mar_overdue_escalation", { relationship: "on_call", channels: %w[bell email] })
    allow(OnCall::CurrentAssignment).to receive(:call)
      .and_return(OnCall::CurrentAssignment::Assignment.new(employee: on_call_staff.last))
  end

  it "warns the attendant on shift when the window closes" do
    monitor_at(at(9, 5))

    expect(dose.reload).to have_attributes(status: "pending", escalation_level: Mar::Dose::ESCALATION_LEVELS[:attendant])
    expect(notified_users("mar_overdue")).to contain_exactly(attendant.first)
  end

  it "marks the dose missed and alerts facilitators after the missed threshold" do
    monitor_at(at(9, 5))
    monitor_at(at(10, 0))

    expect(dose.reload).to have_attributes(status: "missed", escalation_level: Mar::Dose::ESCALATION_LEVELS[:facilitators])
    missed = Notification.find_by!(subject: dose, kind: "mar_missed")
    expect(missed).to have_attributes(user: facilitator.first, requires_acknowledgement: true, severity: "critical")
  end

  it "escalates to on-call when no facilitator acknowledges in time" do
    monitor_at(at(10, 0))
    monitor_at(at(10, 31))

    expect(dose.reload.escalation_level).to eq(Mar::Dose::ESCALATION_LEVELS[:on_call])
    expect(notified_users("mar_overdue")).to include(on_call_user)
  end

  it "stops escalating once a facilitator acknowledges the missed dose" do
    monitor_at(at(10, 0))
    Notification.find_by!(subject: dose, kind: "mar_missed").update!(acknowledged_at: Time.current)
    monitor_at(at(10, 31))

    expect(dose.reload.escalation_level).to eq(Mar::Dose::ESCALATION_LEVELS[:facilitators])
    expect(notified_users("mar_overdue")).not_to include(on_call_user)
  end

  it "does not escalate a dose that was recorded" do
    dose.update!(status: :given, resolved_at: at(8, 5))
    monitor_at(at(11, 0))

    expect(dose.reload.escalation_level).to eq(Mar::Dose::ESCALATION_LEVELS[:none])
    expect(Notification.where(subject: dose)).to be_empty
  end

  it "resolves doses during a hospital stay as client away without alerts" do
    visit = create(:client_hospital_visit, client:, admitted_at: at(6), discharged_at: nil)
    monitor_at(at(11, 0))

    expect(dose.reload).to have_attributes(status: "client_away", hospital_visit_id: visit.id)
    expect(Notification.where(subject: dose)).to be_empty
  end

  it "sends the escalation step to the job titles the agency chose" do
    nurse_title = create(:job_title, name: "Nurse Lead", slug: "nurse-lead")
    nurse = create(:employee, :employed, employment_job_title: nurse_title)
    nurse_user = create(:user, person: nurse.person)
    set_notification_recipients("mar_overdue_escalation", { job_title: nurse_title, channels: ["bell"] })
    monitor_at(at(10, 0))
    monitor_at(at(10, 31))

    expect(notified_users("mar_overdue")).to include(nurse_user)
    expect(notified_users("mar_overdue")).not_to include(on_call_user)
  end

  it "skips a step the agency disabled" do
    NotificationRule.for("mar_overdue_attendant").update!(enabled: false)
    monitor_at(at(9, 5))

    expect(dose.reload.escalation_level).to eq(Mar::Dose::ESCALATION_LEVELS[:attendant])
    expect(notified_users("mar_overdue")).to be_empty
  end

  it "deduplicates notifications across runs" do
    3.times { |index| monitor_at(at(9, 5 + index)) }

    expect(Notification.where(subject: dose, kind: "mar_overdue").count).to eq(1)
  end
end
