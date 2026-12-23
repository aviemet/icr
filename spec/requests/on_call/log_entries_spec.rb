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

    it "renders the log index page with the current holder" do
      get on_call_log_entries_url

      expect(response).to have_http_status(:ok)
      expect(inertia.component).to eq("Operations/OnCall/Log")
      expect(inertia.props[:label]).to eq("E-Pager")
      expect(inertia.props[:current]).to include(
        "employee_name" => facilitator.person.name,
        "employee_slug" => facilitator.slug,
      )
    end

    it "renders the dedicated log event form" do
      client = create(:client)
      create(:clients_manager, client: client, manager: facilitator, starts_at: 1.month.ago)

      get new_on_call_log_entry_url

      expect(response).to have_http_status(:ok)
      expect(inertia.component).to eq("Operations/OnCall/Log/New")
      expect(inertia.props[:caller_employee_groups]).to be_present
      expect(inertia.props[:client_options]).to include(
        hash_including(
          value: client.id.to_s,
          label: client.person.name,
          facilitator_name: facilitator.person.name,
        ),
      )
    end

    it "creates an entry linked to the covering handoff" do
      post on_call_log_entries_url, params: { log_entry: entry_attributes }

      entry = OnCall::LogEntry.sole
      expect(response).to redirect_to(on_call_log_entry_path(entry))
      expect(entry.on_call_period.employee).to eq(facilitator)
    end

    it "creates an entry with multiple clients and notifies their facilitators" do
      first_client = create(:client)
      second_client = create(:client)
      create(:clients_manager, client: first_client, manager: facilitator, starts_at: 1.month.ago)

      expect {
        post on_call_log_entries_url, params: {
          log_entry: entry_attributes.merge(client_ids: [first_client.id, second_client.id]),
        }
      }.to change(Notification, :count).by(1)

      entry = OnCall::LogEntry.sole
      expect(entry.clients).to contain_exactly(first_client, second_client)
      expect(Notification.sole.user).to eq(facilitator_user)
      expect(Notification.sole.subject).to eq(entry)
    end

    it "creates an entry from a selected employee caller" do
      post on_call_log_entries_url, params: {
        log_entry: entry_attributes.merge(
          caller_name: "",
          caller_employee_id: facilitator.id,
          summary: "<p>Client fell</p>",
        ),
      }

      entry = OnCall::LogEntry.sole
      expect(response).to redirect_to(on_call_log_entry_path(entry))
      expect(entry.caller_employee).to eq(facilitator)
      expect(entry.caller_name).to eq(facilitator.person.name)
      expect(entry.summary).to eq("<p>Client fell</p>")
    end

    it "does not create an entry for a call time in the future" do
      post on_call_log_entries_url, params: { log_entry: entry_attributes.merge(occurred_at: 1.hour.from_now.iso8601) }

      expect(OnCall::LogEntry.count).to eq(0)
    end

    it "records a sensitive access event each time an entry is opened" do
      entry = OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 2, 9, 0), caller_name: "A", summary: "B")

      expect { get on_call_log_entry_url(entry) }.to change(SensitiveAccessEvent, :count).by(1)
      expect(response).to be_successful
      expect(inertia.props[:reported_to_employee_options]).to include(
        hash_including(value: facilitator.id.to_s, label: facilitator.person.name),
      )
    end

    it "renders the dedicated edit page" do
      entry = OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 2, 9, 0), caller_name: "A", summary: "B")

      get edit_on_call_log_entry_url(entry)

      expect(response).to have_http_status(:ok)
      expect(inertia.component).to eq("Operations/OnCall/Log/Edit")
      expect(inertia.props[:caller_employee_groups]).to be_present
    end

    it "escalates a call to an incident report and links it back" do
      job_title.add_role(:create, IncidentReport)
      entry = OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 2, 9, 0), caller_name: "A", summary: "<p>B</p>")
      client = create(:client)

      expect {
        post escalate_on_call_log_entry_url(entry), params: { client_id: client.id, reported_to_employee_id: facilitator.id }
      }.to change(IncidentReport, :count).by(1)

      expect(entry.reload.incident_report).to be_present
      expect(entry.incident_report.description).to eq("B")
      expect(response).to redirect_to(incident_report_path(entry.incident_report))
    end

    it "refuses escalation when reported_to is not on-call eligible" do
      job_title.add_role(:create, IncidentReport)
      entry = OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 2, 9, 0), caller_name: "A", summary: "B")
      attendant = create(
        :employee,
        :employed,
        employment_job_title: create(:job_title, name: "Attendant Staff"),
        active_at: 1.year.ago.to_date,
      )

      post escalate_on_call_log_entry_url(entry), params: {
        client_id: create(:client).id,
        reported_to_employee_id: attendant.id,
      }

      expect(entry.reload.incident_report).to be_nil
      expect(response).to redirect_to(on_call_log_entry_path(entry))
    end

    it "refuses escalation when the job title cannot create incident reports" do
      entry = OnCall::LogEntry.create!(occurred_at: pacific_time(2026, 12, 2, 9, 0), caller_name: "A", summary: "B")

      post escalate_on_call_log_entry_url(entry), params: { client_id: create(:client).id, reported_to_employee_id: facilitator.id }

      expect(response).to have_http_status(:redirect)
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
    end
  end
end
