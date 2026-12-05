# frozen_string_literal: true

require "rails_helper"
require_relative "../support/devise"

RSpec.describe "ShiftSchedulingNotices", type: :request do
  login_user(:admin)

  def build_shift_event(employee:, starts_at:, ends_at:, client:)
    event = Calendar::Event.new(
      starts_at: starts_at,
      ends_at: ends_at,
      category_id: Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category|
        category.system = true
      }.id,
    )
    event.event_participants.build(participant: client)
    ClientsAttendant.find_or_create_by!(client: client, attendant: employee) do |assignment|
      assignment.starts_at = 4.years.ago
    end
    event.build_shift(
      employee: employee,
      service_type: ServiceType.find_by(slug: "regular") || create(:service_type, :system),
    )
    event.save!
    event
  end

  it "acknowledges an overtime notice and redirects to the client schedule" do
    employee = create(:employee, :employed)
    client = create(:client)
    event = build_shift_event(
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
end
