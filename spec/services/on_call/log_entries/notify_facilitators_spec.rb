require "rails_helper"

RSpec.describe OnCall::LogEntries::NotifyFacilitators do
  include_context "with on-call roster"

  let(:job_title) { create(:job_title) }
  let(:first_facilitator) { alpha }
  let(:second_facilitator) { bravo }
  let!(:first_user) { create(:user, person: first_facilitator.person) }
  let!(:second_user) { create(:user, person: second_facilitator.person) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([first_facilitator, second_facilitator])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  def create_managed_client(manager:)
    client = create(:client)
    create(:clients_manager, client: client, manager: manager, starts_at: 1.month.ago)
    client
  end

  it "notifies each facilitator once per log entry and groups their clients" do
    client_one = create_managed_client(manager: first_facilitator)
    client_two = create_managed_client(manager: first_facilitator)
    client_three = create_managed_client(manager: second_facilitator)
    unassigned_client = create(:client)

    entry = OnCall::LogEntry.create!(
      occurred_at: pacific_time(2026, 12, 2, 9, 0),
      caller_name: "Attendant Jones",
      summary: "<p>Client needed assistance</p>",
      clients: [client_one, client_two, client_three, unassigned_client],
    )

    notifications = described_class.call(log_entry: entry)

    expect(notifications.size).to eq(2)
    first_notification = Notification.find_by!(user: first_user, subject: entry)
    second_notification = Notification.find_by!(user: second_user, subject: entry)

    expect(first_notification.kind).to eq("on_call_log_entry")
    expect(first_notification.title).to include(client_one.person.name)
    expect(first_notification.title).to include(client_two.person.name)
    expect(first_notification.body).to eq("Client needed assistance")
    expect(first_notification.href).to eq(Rails.application.routes.url_helpers.on_call_log_entry_path(entry))

    expect(second_notification.title).to include(client_three.person.name)
  end

  it "dedupes repeat notifications while notifying newly added facilitators on edit" do
    client_one = create_managed_client(manager: first_facilitator)
    client_two = create_managed_client(manager: second_facilitator)

    entry = OnCall::LogEntry.create!(
      occurred_at: pacific_time(2026, 12, 2, 9, 0),
      caller_name: "Attendant Jones",
      summary: "Initial summary",
      clients: [client_one],
    )

    expect { described_class.call(log_entry: entry) }.to change(Notification, :count).by(1)

    entry.clients << client_two

    expect { described_class.call(log_entry: entry) }.to change(Notification, :count).by(1)
    expect(Notification.where(subject: entry, user: first_user).count).to eq(1)
    expect(Notification.where(subject: entry, user: second_user).count).to eq(1)
  end
end
