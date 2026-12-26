require "rails_helper"
require_relative "../support/devise"

RSpec.describe "/clock" do
  include_context "with frozen time"

  let(:employee) { create(:employee, :employed) }
  let(:client) { create(:client) }
  let(:shift) { shift_for(employee, starts_at: Time.current, ends_at: 4.hours.from_now) }

  before do
    Flipper.enable(:evv_clock)
    sign_in create(:user, person: employee.person)
  end

  def shift_for(owner, starts_at:, ends_at:)
    create_shift_event(employee: owner, client: client, starts_at: starts_at, ends_at: ends_at).shift
  end

  it "lists only the signed-in employee's shifts that overlap today" do
    today = Time.zone.today
    overnight = shift_for(employee, starts_at: today.yesterday.in_time_zone.change(hour: 22), ends_at: today.in_time_zone.change(hour: 6))
    current = shift
    shift_for(employee, starts_at: today.tomorrow.in_time_zone.change(hour: 9), ends_at: today.tomorrow.in_time_zone.change(hour: 12))
    shift_for(create(:employee, :employed), starts_at: Time.current, ends_at: 2.hours.from_now)

    get clock_url

    expect(inertia.props.deep_symbolize_keys.fetch(:today_shifts).pluck(:id)).to eq([overnight.id, current.id])
  end

  it "clocks in and out of an assigned shift" do
    post clock_entries_url, params: { shift_id: shift.id }, as: :json
    expect(response).to have_http_status(:created)

    entry = shift.reload.clock_entry
    travel_to(20.minutes.from_now)
    patch clock_out_shift_url(entry.shift_id), as: :json

    expect(response).to have_http_status(:ok)
    expect(entry.reload.clocked_out_at - entry.clocked_in_at).to eq(20.minutes)
  end

  it "answers 401 to a clock-out after the session times out, and accepts it once signed in again" do
    post clock_entries_url, params: { shift_id: shift.id }, as: :json
    entry = shift.reload.clock_entry
    travel_to(4.hours.from_now)

    patch clock_out_shift_url(entry.shift_id), as: :json
    expect(response).to have_http_status(:unauthorized)
    expect(response.parsed_body["error"]).to eq(I18n.t("devise.failure.timeout"))
    expect(entry.reload).to be_clocked_in

    punched_at = 1.hour.ago
    sign_in User.find_by!(person: employee.person)
    patch clock_out_shift_url(entry.shift_id), params: { timestamp: punched_at.iso8601 }, as: :json
    expect(response).to have_http_status(:ok)
    expect(entry.reload.clocked_out_at).to eq(punched_at)
  end

  it "rejects clocking in to another employee's shift" do
    other_shift = shift_for(create(:employee, :employed), starts_at: Time.current, ends_at: 2.hours.from_now)

    post clock_entries_url, params: { shift_id: other_shift.id }, as: :json

    expect(response).to have_http_status(:unprocessable_content)
    expect(other_shift.reload.clock_entry).to be_nil
  end

  it "refuses clock-out and notes on another employee's entry" do
    owner = create(:employee, :employed)
    entry = Evv::ClockIn.call(
      shift: shift_for(owner, starts_at: Time.current, ends_at: 2.hours.from_now), employee: owner,
    ).clock_entry

    patch clock_out_shift_url(entry.shift_id), as: :json
    patch note_clock_entry_url(entry), params: { employee_note: "Changed" }, as: :json

    expect(entry.reload).to be_clocked_in
    expect(entry.employee_note).to be_nil
  end

  it "accepts a queued clock-in and clock-out keyed by shift, once each" do
    shift = shift_for(employee, starts_at: 5.hours.ago, ends_at: 1.hour.ago)
    clock_in = { shift_id: shift.id, timestamp: 5.hours.ago.iso8601(3), source: "offline_sync" }
    clock_out = { timestamp: 1.hour.ago.iso8601(3), source: "offline_sync" }

    2.times do
      post clock_entries_url, params: clock_in, as: :json
      expect(response).to have_http_status(:created)
    end
    2.times do
      patch clock_out_shift_url(shift.id), params: clock_out, as: :json
      expect(response).to have_http_status(:ok)
    end

    entry = shift.reload.clock_entry
    expect([entry.clocked_in_at, entry.clocked_out_at]).to eq([5.hours.ago, 1.hour.ago])
    expect(entry).to be_needs_review
  end

  it "answers a clock-out without a clock-in with the clock rule" do
    patch clock_out_shift_url(shift.id), as: :json

    expect(response).to have_http_status(:unprocessable_content)
    expect(response.parsed_body["error"]).to eq(I18n.t("evv.errors.not_clocked_in"))
  end

  describe "a missed visit" do
    let(:missed) { shift_for(employee, starts_at: 1.day.ago, ends_at: 20.hours.ago) }
    let(:times) { { starts_at: 1.day.ago.iso8601, ends_at: 20.hours.ago.iso8601, revision_reason_code: "Forgot to clock in" } }

    it "is listed until the employee sends times for review" do
      missed
      get clock_url
      expect(inertia.props.deep_symbolize_keys.fetch(:missed_visits).pluck(:id)).to eq([missed.id])

      post missed_visit_shift_url(missed), params: times
      expect(missed.reload.clock_entry).to be_needs_review

      get clock_url
      expect(inertia.props[:missed_visits]).to be_empty
    end

    it "refuses times for another employee's shift" do
      other = shift_for(create(:employee, :employed), starts_at: 1.day.ago, ends_at: 20.hours.ago)

      post missed_visit_shift_url(other), params: times

      expect(other.reload.clock_entry).to be_nil
    end
  end
end
