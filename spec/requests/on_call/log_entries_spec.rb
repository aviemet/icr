require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "/on_call/log" do
  let(:job_title) { create(:job_title) }
  let(:facilitator) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:facilitator_user) { create(:user, person: facilitator.person) }
  let(:attendant_user) { create(:user, person: create(:employee, :employed).person) }
  let(:entry_attributes) do
    { occurred_at: pacific_time(2026, 12, 2, 9, 0).iso8601, caller_name: "Attendant Jones", summary: "Client fell" }
  end

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    %i[index show create update].each { |action| job_title.add_role(action, OnCall::LogEntry) }
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([facilitator])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  context "when signed in as a facilitator" do
    before { sign_in facilitator_user }

    it "creates an entry linked to the covering handoff" do
      post on_call_log_entries_url, params: { log_entry: entry_attributes }

      entry = OnCall::LogEntry.last
      expect(response).to redirect_to(on_call_log_entry_path(entry))
      expect(entry.on_call_period.employee).to eq(facilitator)
    end

    it "does not create an entry for a call time in the future" do
      post on_call_log_entries_url, params: { log_entry: entry_attributes.merge(occurred_at: 1.hour.from_now.iso8601) }

      expect(OnCall::LogEntry.count).to eq(0)
    end

    it "records a sensitive access event each time an entry is opened" do
      entry = OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 2, 9, 0), caller_name: "A", summary: "B")

      expect { get on_call_log_entry_url(entry) }.to change(SensitiveAccessEvent, :count).by(1)
      expect(response).to be_successful
    end

    it "escalates a call to an incident report and links it back" do
      job_title.add_role(:create, IncidentReport)
      entry = OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 2, 9, 0), caller_name: "A", summary: "B")
      client = create(:client)

      expect {
        post escalate_on_call_log_entry_url(entry), params: { client_id: client.id, reported_to_employee_id: facilitator.id }
      }.to change(IncidentReport, :count).by(1)

      expect(entry.reload.incident_report).to be_present
      expect(response).to redirect_to(incident_report_path(entry.incident_report))
    end

    it "refuses escalation when the job title cannot create incident reports" do
      entry = OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 2, 9, 0), caller_name: "A", summary: "B")

      expect {
        post escalate_on_call_log_entry_url(entry), params: { client_id: create(:client).id, reported_to_employee_id: facilitator.id }
      }.not_to change(IncidentReport, :count)
      expect(entry.reload.incident_report).to be_nil
    end

    it "keeps prior versions when an entry is edited" do
      entry = OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 2, 9, 0), caller_name: "A", summary: "B")

      patch on_call_log_entry_url(entry), params: { log_entry: { summary: "B revised" } }

      expect(entry.reload.summary).to eq("B revised")
      expect(entry.versions.count).to eq(2)
    end
  end

  context "when the user lacks the on-call log grant" do
    before { sign_in attendant_user }

    it "denies the log index" do
      get on_call_log_entries_url

      expect(response).to have_http_status(:redirect)
      expect(response).not_to have_http_status(:ok)
    end
  end
end
