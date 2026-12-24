# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::SendApprovalReminders do
  include ActiveJob::TestHelper

  around do |example|
    travel_to(Time.zone.local(2024, 3, 25, 12, 0, 0)) { example.run }
  end

  before do
    ActiveJob::Base.queue_adapter = :test
    clear_enqueued_jobs
    ActionMailer::Base.deliveries.clear
    Setting.payroll_due_date_rule_type = Setting::PAYROLL_DUE_DATE_RULE_TYPES[:days_after_period_end]
    Setting.payroll_due_date_days = 5
  end

  def create_closed_period(**attrs)
    cursor = 20.days.ago.to_date
    starts_on, ends_on = Payroll::Period.period_dates(cursor)
    while ends_on >= Date.current
      cursor -= 15.days
      starts_on, ends_on = Payroll::Period.period_dates(cursor)
    end

    create(
      :pay_period,
      starts_at: starts_on.beginning_of_day,
      ends_at: ends_on.end_of_day,
      finalized_at: nil,
      **attrs,
    )
  end

  def link_user(employee)
    create(:user, person: employee.person)
  end

  def delivered_to
    ActionMailer::Base.deliveries.map(&:to).flatten
  end

  describe ".call" do
    it "sends nothing when the reminder rule is disabled" do
      NotificationRule.for("payroll_approval_reminder").update!(enabled: false)
      pay_period = create_closed_period
      create(:timesheet, pay_period: pay_period, approved_at: nil)
      create(:user).tap { |user| user.add_role(:admin) }

      perform_enqueued_jobs { described_class.call }

      expect(ActionMailer::Base.deliveries).to be_empty
    end

    it "sends nothing for open periods" do
      pay_period = create(
        :pay_period,
        starts_at: 2.days.ago.beginning_of_day,
        ends_at: 5.days.from_now.end_of_day,
        finalized_at: nil,
      )
      create(:timesheet, pay_period: pay_period, approved_at: nil)
      create(:user).tap { |user| user.add_role(:admin) }

      perform_enqueued_jobs { described_class.call }

      expect(ActionMailer::Base.deliveries).to be_empty
    end

    it "sends nothing for finalized periods" do
      pay_period = create_closed_period(finalized_at: 1.day.ago)
      create(:timesheet, pay_period: pay_period, approved_at: nil)
      create(:user).tap { |user| user.add_role(:admin) }

      perform_enqueued_jobs { described_class.call }

      expect(ActionMailer::Base.deliveries).to be_empty
    end

    it "sends nothing when all timesheets are approved" do
      pay_period = create_closed_period
      create(:timesheet, pay_period: pay_period, approved_at: Date.current)
      create(:user).tap { |user| user.add_role(:admin) }

      perform_enqueued_jobs { described_class.call }

      expect(ActionMailer::Base.deliveries).to be_empty
    end

    it "emails admins with the full pending count" do
      pay_period = create_closed_period
      create(:timesheet, pay_period: pay_period, approved_at: nil)
      create(:timesheet, pay_period: pay_period, approved_at: nil)
      admin = create(:user).tap { |user| user.add_role(:admin) }

      perform_enqueued_jobs { described_class.call }

      expect(delivered_to).to eq([admin.email])
      expect(ActionMailer::Base.deliveries.last.subject).to include("2 timesheets")
      expect(ActionMailer::Base.deliveries.last.body.encoded).to include("/payroll/periods/#{pay_period.slug}")
    end

    it "emails org-wide approvers with the full pending count" do
      job_title = create(:job_title)
      job_title.add_role(:index, Timesheet)
      job_title.add_role(:update, Timesheet)
      approver = create(:employee, :employed)
      approver.assign_job_title(job_title)
      approver.reload
      user = link_user(approver)

      pay_period = create_closed_period
      create(:timesheet, pay_period: pay_period, approved_at: nil)
      create(:timesheet, pay_period: pay_period, approved_at: nil)

      perform_enqueued_jobs { described_class.call }

      expect(delivered_to).to eq([user.email])
      expect(ActionMailer::Base.deliveries.last.subject).to include("2 timesheets")
    end

    it "emails caseload facilitators with pending shift count for their clients" do
      job_title = create(:job_title)
      job_title.add_role(:update, Timesheet)
      facilitator = create(:employee, :employed)
      facilitator.assign_job_title(job_title)
      facilitator.reload
      user = link_user(facilitator)

      caseload_client = create(:client)
      other_client = create(:client)
      create(:clients_manager, manager: facilitator, client: caseload_client, starts_at: 1.week.ago)
      managed = create(:employee, :employed)
      unmanaged = create(:employee, :employed)

      pay_period = create_closed_period
      shift_day = pay_period.starts_at.to_date + 1.day
      managed_timesheet = create(:timesheet, pay_period: pay_period, employee: managed, approved_at: nil)
      unmanaged_timesheet = create(:timesheet, pay_period: pay_period, employee: unmanaged, approved_at: nil)

      managed_event = create(
        :calendar_event,
        starts_at: Time.zone.local(shift_day.year, shift_day.month, shift_day.day, 9, 0, 0),
        ends_at: Time.zone.local(shift_day.year, shift_day.month, shift_day.day, 17, 0, 0),
      )
      managed_event.event_participants.create!(participant: caseload_client)
      create(
        :shift,
        employee: managed,
        timesheet: managed_timesheet,
        calendar_event: managed_event,
        facilitator_approved_at: nil,
      )

      other_day = pay_period.starts_at.to_date + 2.days
      other_event = create(
        :calendar_event,
        starts_at: Time.zone.local(other_day.year, other_day.month, other_day.day, 9, 0, 0),
        ends_at: Time.zone.local(other_day.year, other_day.month, other_day.day, 17, 0, 0),
      )
      other_event.event_participants.create!(participant: other_client)
      create(
        :shift,
        employee: unmanaged,
        timesheet: unmanaged_timesheet,
        calendar_event: other_event,
        facilitator_approved_at: nil,
      )

      perform_enqueued_jobs { described_class.call }

      expect(delivered_to).to eq([user.email])
      expect(ActionMailer::Base.deliveries.last.subject).to include("1 timesheet")
    end

    it "emails employees added through a job title with the full pending count" do
      job_title = create(:job_title)
      office_manager = create(:employee, :employed)
      office_manager.assign_job_title(job_title)
      user = link_user(office_manager.reload)
      set_notification_recipients("payroll_approval_reminder", { job_title:, channels: ["email"] })

      pay_period = create_closed_period
      create(:timesheet, pay_period: pay_period, approved_at: nil)
      create(:timesheet, pay_period: pay_period, approved_at: nil)

      perform_enqueued_jobs { described_class.call }

      expect(delivered_to).to eq([user.email])
      expect(ActionMailer::Base.deliveries.last.subject).to include("2 timesheets")
    end

    it "skips email for a user who muted it and sends one reminder per period per day" do
      admin = create(:user).tap { |user| user.add_role(:admin) }
      muted_admin = create(:user).tap { |user| user.add_role(:admin) }
      muted_admin.notification_preferences.create!(rule_key: "payroll_approval_reminder", muted_channels: ["email"])
      pay_period = create_closed_period
      create(:timesheet, pay_period: pay_period, approved_at: nil)

      perform_enqueued_jobs do
        described_class.call
        described_class.call
      end

      expect(delivered_to).to eq([admin.email])
    end

    it "skips facilitators with no pending caseload shifts" do
      job_title = create(:job_title)
      job_title.add_role(:update, Timesheet)
      facilitator = create(:employee, :employed)
      facilitator.assign_job_title(job_title)
      facilitator.reload
      link_user(facilitator)

      unmanaged = create(:employee, :employed)
      pay_period = create_closed_period
      create(:timesheet, pay_period: pay_period, employee: unmanaged, approved_at: nil)

      perform_enqueued_jobs { described_class.call }

      expect(ActionMailer::Base.deliveries).to be_empty
    end
  end
end
