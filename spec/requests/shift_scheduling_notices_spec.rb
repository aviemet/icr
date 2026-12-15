# frozen_string_literal: true

require "rails_helper"
require_relative "../support/devise"

RSpec.describe "ShiftSchedulingNotices", type: :request do
  login_user(:admin)

  it "acknowledges an overtime notice and redirects to the client schedule" do
    employee = create(:employee, :employed)
    client = create(:client)
    event = create_shift_event(
      employee: employee,
      client: client,
      starts_at: Time.zone.parse("2026-11-16 09:00"),
      ends_at: Time.zone.parse("2026-11-16 17:00"),
    )
    notice = ShiftSchedulingNotice.create!(
      shift: event.shift,
      kinds: ["overtime"],
      explanation: "Coverage",
      overtime_hours: 2,
      created_by: User.first || create(:user),
    )

    post acknowledge_shift_scheduling_notice_url(notice)

    expect(response).to redirect_to(schedule_client_path(client))
    expect(notice.reload).to be_acknowledged
  end

  it "acknowledges an overtime notice from GET and redirects to the client schedule" do
    employee = create(:employee, :employed)
    client = create(:client)
    event = create_shift_event(
      employee: employee,
      client: client,
      starts_at: Time.zone.parse("2026-11-16 09:00"),
      ends_at: Time.zone.parse("2026-11-16 17:00"),
    )
    notice = ShiftSchedulingNotice.create!(
      shift: event.shift,
      kinds: ["overtime"],
      explanation: "Coverage",
      overtime_hours: 2,
      created_by: User.first || create(:user),
    )

    get acknowledge_shift_scheduling_notice_url(notice)

    expect(response).to redirect_to(schedule_client_path(client))
    expect(notice.reload).to be_acknowledged
  end
end
