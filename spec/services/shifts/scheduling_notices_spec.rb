# frozen_string_literal: true

require "rails_helper"

RSpec.describe Shifts::SchedulingNotices do
  include ActiveJob::TestHelper

  before do
    ActiveJob::Base.queue_adapter = :test
  end

  around do |example|
    Setting.schedule_gap_alerts_enabled = true
    Setting.schedule_gap_alert_minutes = 120
    Setting.schedule_overtime_alerts_enabled = false
    example.run
  ensure
    Setting.schedule_gap_alerts_enabled = false
    Setting.schedule_overtime_alerts_enabled = false
  end

  it "allows a gap alert without an explanation" do
    employee = create(:employee, :employed)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    create_shift_event(
      employee: employee,
      client: create(:client),
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    result = described_class.gate!(
      employee_id: employee.id,
      starts_at: ends_at + 15.minutes,
      ends_at: ends_at + 4.hours,
      client_ids: [create(:client).id],
    )

    expect(result.alerts.pluck(:kind)).to eq(["gap"])
    expect(result.requires_explanation).to be(false)
  end

  it "requires an explanation when overtime increases" do
    Setting.schedule_overtime_alerts_enabled = true
    Setting.overtime_daily_hours = 8
    employee = create(:employee, :employed)
    client = create(:client)
    day = Time.zone.parse("2026-11-16 09:00")
    create_shift_event(employee: employee, client: client, starts_at: day, ends_at: day + 8.hours)

    expect {
      described_class.gate!(
        employee_id: employee.id,
        starts_at: day + 9.hours,
        ends_at: day + 13.hours,
        client_ids: [client.id],
        service_type_id: ServiceType.find_by(slug: "regular")&.id,
      )
    }.to raise_error(Shifts::SchedulingNotices::GateError)
  ensure
    Setting.schedule_overtime_alerts_enabled = false
  end

  it "passes the gate without alerts when the neighboring shift is the same client" do
    employee = create(:employee, :employed)
    client = create(:client)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    create_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    result = described_class.gate!(
      employee_id: employee.id,
      starts_at: ends_at,
      ends_at: ends_at + 4.hours,
      client_ids: [client.id],
    )

    expect(result.alerts).to eq([])
    expect(result.requires_explanation).to be(false)
  end

  it "records a notice and enqueues director mail when explanation is present" do
    employee = create(:employee, :employed)
    client = create(:client)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    create_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )
    event = create_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at + 15.minutes,
      ends_at: ends_at + 4.hours,
    )
    creator = create(:user)
    director_title = Employee::JobTitle.find_by(slug: "director") ||
      create(:job_title, name: "Director", slug: "director")
    director = create(
      :employee,
      :employed,
      employment_job_title: director_title,
      active_at: 1.year.ago.to_date,
    )
    director_user = create(:user, email: "director@example.com")
    director.person.update!(user: director_user)
    set_notification_recipients("scheduling_alert", { job_title: director_title, channels: ["email"] })

    expect {
      described_class.record!(
        shift: event.shift,
        explanation: "Client preferred this attendant",
        created_by: creator,
        alerts: [{ kind: "gap", gap_minutes: 15 }],
      )
    }.to have_enqueued_mail(ScheduleMailer, :scheduling_alert)

    notice = ShiftSchedulingNotice.find_by!(shift: event.shift)
    expect(notice.explanation).to eq("Client preferred this attendant")
    expect(notice.kinds).to eq(["gap"])
    expect(notice.gap_minutes).to eq(15)
    expect(Notification.where(subject: notice).map(&:user)).to eq([director_user])
  end

  it "sends the facilitator every channel and directors only the bell" do
    employee = create(:employee, :employed)
    client = create(:client)
    facilitator = create(:employee, :employed)
    facilitator_user = create(:user, person: facilitator.person)
    create(:clients_manager, manager: facilitator, client: client, starts_at: 1.week.ago)
    director_title = create(:job_title)
    director = create(:employee, :employed, employment_job_title: director_title)
    director_user = create(:user, person: director.person)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    event = create_shift_event(employee: employee, client: client, starts_at: ends_at, ends_at: ends_at + 4.hours)
    set_notification_recipients(
      "scheduling_alert",
      { relationship: "client_facilitator", channels: %w[bell email sms] },
      { job_title: director_title, channels: ["bell"] },
    )
    allow(Notifications::SmsDelivery).to receive(:call)

    notice = nil
    expect {
      notice = described_class.record!(
        shift: event.shift,
        explanation: "Needed coverage",
        created_by: create(:user),
        alerts: [{ kind: "gap", gap_minutes: 0 }],
      )
    }.to have_enqueued_mail(ScheduleMailer, :scheduling_alert).once

    facilitator_notification = Notification.find_by!(subject: notice, user: facilitator_user)
    director_notification = Notification.find_by!(subject: notice, user: director_user)
    expect(facilitator_notification).to have_attributes(read_at: nil, emailed_at: be_present)
    expect(director_notification).to have_attributes(read_at: nil, emailed_at: nil)
    expect(Notifications::SmsDelivery).to have_received(:call).once.with(facilitator_notification)
  end

  it "skips the gate when alerts are disabled" do
    Setting.schedule_gap_alerts_enabled = false
    employee = create(:employee, :employed)
    client = create(:client)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    create_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at - 8.hours,
      ends_at: ends_at,
    )

    result = described_class.gate!(
      employee_id: employee.id,
      starts_at: ends_at + 15.minutes,
      ends_at: ends_at + 4.hours,
      client_ids: [client.id],
    )

    expect(result.alerts).to eq([])
    expect(result.requires_explanation).to be(false)
  end

  it "does not enqueue mail when the scheduling alert rule is disabled" do
    NotificationRule.for("scheduling_alert").update!(enabled: false)
    employee = create(:employee, :employed)
    client = create(:client)
    ends_at = Time.zone.parse("2026-11-16 17:00")
    event = create_shift_event(
      employee: employee,
      client: client,
      starts_at: ends_at,
      ends_at: ends_at + 4.hours,
    )
    creator = create(:user)

    expect {
      described_class.record!(
        shift: event.shift,
        explanation: "Needed coverage",
        created_by: creator,
        alerts: [{ kind: "gap", gap_minutes: 0 }],
      )
    }.not_to have_enqueued_mail(ScheduleMailer, :scheduling_alert)
  end
end
