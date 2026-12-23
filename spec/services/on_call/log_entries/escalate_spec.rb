require "rails_helper"

RSpec.describe OnCall::LogEntries::Escalate do
  include_context "with on-call roster"

  let(:job_title) { create(:job_title) }
  let(:reporter) { create(:employee, :employed) }
  let(:reported_to) { alpha }
  let(:client) { create(:client) }
  let(:entry) do
    OnCall::LogEntry.create!(
      occurred_at: pacific_time(2026, 12, 2, 9, 0),
      caller_name: "Attendant Jones",
      summary: "Client fell in the kitchen",
    )
  end

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  it "files an incident report from the entry and links it back" do
    result = described_class.call(log_entry: entry, reporter: reporter, reported_to: reported_to, client: client)

    expect(result).to be_success
    report = result.incident_report
    expect(report.client).to eq(client)
    expect(report.description).to eq("Client fell in the kitchen")
    expect(report.occurred_at).to eq(pacific_time(2026, 12, 2, 9, 0))
    expect(entry.reload.incident_report).to eq(report)
    expect(entry.clients).to include(client)
  end

  it "defaults to the sole client when the entry has one client" do
    entry.clients << client
    result = described_class.call(log_entry: entry, reporter: reporter, reported_to: reported_to, client: nil)

    expect(result).to be_success
    expect(result.incident_report.client).to eq(client)
  end

  it "requires an explicit client when the entry has multiple clients" do
    second_client = create(:client)
    entry.clients = [client, second_client]
    result = described_class.call(log_entry: entry, reporter: reporter, reported_to: reported_to, client: nil)

    expect(result).not_to be_success
    expect(result.errors).to include("Choose a client for this incident")
  end

  it "returns the existing report instead of filing a second one" do
    first = described_class.call(log_entry: entry, reporter: reporter, reported_to: reported_to, client: client)

    expect {
      second = described_class.call(log_entry: entry.reload, reporter: reporter, reported_to: reported_to, client: client)
      expect(second.incident_report).to eq(first.incident_report)
    }.not_to change(IncidentReport, :count)
  end

  it "requires a client when the entry has none" do
    result = described_class.call(log_entry: entry, reporter: reporter, reported_to: reported_to, client: nil)

    expect(result).not_to be_success
    expect(result.errors).to include("Choose a client for this incident")
    expect(entry.reload.incident_report).to be_nil
  end
end
