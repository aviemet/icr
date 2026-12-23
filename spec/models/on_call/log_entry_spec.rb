require "rails_helper"

# == Schema Information
#
# Table name: on_call_log_entries
#
#  id                 :uuid             not null, primary key
#  action_taken       :text
#  caller_name        :string           not null
#  occurred_at        :datetime         not null
#  summary            :text             not null
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  caller_employee_id :uuid
#  incident_report_id :uuid
#  on_call_period_id  :uuid             not null
#
# Indexes
#
#  index_on_call_log_entries_on_caller_employee_id  (caller_employee_id)
#  index_on_call_log_entries_on_incident_report_id  (incident_report_id)
#  index_on_call_log_entries_on_on_call_period_id   (on_call_period_id)
#
# Foreign Keys
#
#  fk_rails_...  (caller_employee_id => employees.id)
#  fk_rails_...  (incident_report_id => incident_reports.id)
#  fk_rails_...  (on_call_period_id => on_call_periods.id)
#
RSpec.describe OnCall::LogEntry do
  include_context "with on-call roster"

  let(:job_title) { create(:job_title) }

  around { |example| travel_to(pacific_time(2026, 12, 2, 10, 0)) { example.run } }

  before do
    enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
    set_rotation_members!([alpha, bravo])
    OnCall::Periods::EnsureThrough.call(now: Time.current)
  end

  def build_entry(occurred_at:)
    described_class.new(occurred_at: occurred_at, caller_name: "Attendant Jones", summary: "Client fell in the kitchen")
  end

  it "links to the handoff covering the time of the call" do
    entry = build_entry(occurred_at: pacific_time(2026, 12, 2, 9, 0))
    entry.save!

    expect(entry.on_call_period.employee).to eq(alpha)
  end

  it "keeps a past call linked to the holder who took it after the rotation changes" do
    entry = build_entry(occurred_at: pacific_time(2026, 12, 2, 9, 0))
    entry.save!

    set_rotation_members!([bravo, alpha])
    OnCall::Periods::ApplyEdit.call(effective_at: Time.current)

    expect(entry.reload.on_call_period.employee).to eq(alpha)
  end

  it "rejects a call time that no handoff covers" do
    entry = build_entry(occurred_at: pacific_time(2026, 11, 1, 9, 0))

    expect(entry).not_to be_valid
    expect(entry.errors[:on_call_period]).to include("no on-call holder covers this time")
  end

  it "rejects a call time in the future" do
    entry = build_entry(occurred_at: 1.hour.from_now)

    expect(entry).not_to be_valid
    expect(entry.errors[:occurred_at]).to include("cannot be in the future")
  end

  it "stores the summary encrypted at rest" do
    entry = build_entry(occurred_at: pacific_time(2026, 12, 2, 9, 0))
    entry.save!

    raw_summary = described_class.connection.select_value(
      described_class.unscoped.where(id: entry.id).select(:summary).to_sql,
    )

    expect(raw_summary).not_to include("Client fell in the kitchen")
    expect(entry.reload.summary).to eq("Client fell in the kitchen")
  end

  it "copies the caller name from the selected employee" do
    entry = described_class.new(
      occurred_at: pacific_time(2026, 12, 2, 9, 0),
      caller_employee: alpha,
      summary: "Client fell",
    )

    expect(entry).to be_valid
    expect(entry.caller_name).to eq(alpha.person.name)
  end

  it "rejects a summary that is only empty rich text" do
    entry = build_entry(occurred_at: pacific_time(2026, 12, 2, 9, 0))
    entry.summary = "<p></p>"

    expect(entry).not_to be_valid
    expect(entry.errors[:summary]).to be_present
  end

  it "associates multiple clients" do
    first_client = create(:client)
    second_client = create(:client)
    entry = build_entry(occurred_at: pacific_time(2026, 12, 2, 9, 0))
    entry.clients = [first_client, second_client]
    entry.save!

    expect(entry.reload.clients).to contain_exactly(first_client, second_client)
  end
end
