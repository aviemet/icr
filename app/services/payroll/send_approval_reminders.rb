# frozen_string_literal: true

module Payroll
  class SendApprovalReminders
    def self.call
      new.call
    end

    RULE_KEY = "payroll_approval_reminder"

    def call
      rule = NotificationRule.for(RULE_KEY)
      return unless rule.enabled?

      candidate_periods.find_each do |pay_period|
        recipients_for(pay_period, rule).each do |user, (channels, pending_count)|
          next if pending_count < 1

          publish(pay_period, user, channels, pending_count)
        end
      end
    end

    private

    def publish(pay_period, user, channels, pending_count)
      due_date = Period.payroll_due_date(pay_period.ends_at.to_date)
      url_helpers = Rails.application.routes.url_helpers
      period_url = url_helpers.period_url(pay_period, host: default_host, port: default_port, protocol: default_protocol)
      period_label = [Formatters.date_long(pay_period.starts_at), Formatters.date_long(pay_period.ends_at)].join(" - ")

      Notifications::Publish.call(
        rule: RULE_KEY,
        recipients: { user => channels },
        kind: RULE_KEY,
        severity: "warning",
        title: I18n.t("payroll_mailer.approval_reminder.subject", count: pending_count, period: period_label),
        href: url_helpers.period_path(pay_period),
        subject: pay_period,
        dedupe_key: "#{RULE_KEY}_#{pay_period.id}_#{Date.current.iso8601}",
        mailer: ->(notification) {
          PayrollMailer.with(
            user: notification.user,
            pay_period: pay_period,
            pending_count: pending_count,
            due_date: due_date,
            period_url: period_url,
          ).approval_reminder
        },
      )
    end

    def candidate_periods
      PayPeriod
        .where(finalized_at: nil)
        .where(ends_at: ...Date.current.beginning_of_day)
        .where(
          id: Timesheet.where(approved_at: nil).select(:pay_period_id),
        )
    end

    def recipients_for(pay_period, rule)
      director_pending_ids = director_pending_employee_ids(pay_period)
      return {} if director_pending_ids.empty?

      Notifications::Audience.call(rule).to_h { |user, channels|
        [user, [channels, pending_count_for(user, pay_period, director_pending_ids)]]
      }
    end

    def pending_count_for(user, pay_period, director_pending_ids)
      return director_pending_ids.size if user.admin?

      employee = user.person&.employee
      job_title = employee&.job_title
      return director_pending_ids.size unless job_title&.has_role?(:update, Timesheet)
      return director_pending_ids.size if job_title.has_role?(:index, Timesheet)

      facilitator_pending_shift_count(pay_period, employee, director_pending_ids)
    end

    def director_pending_employee_ids(pay_period)
      Timesheet
        .where(pay_period_id: pay_period.id, approved_at: nil)
        .pluck(:employee_id)
    end

    def facilitator_pending_shift_count(pay_period, employee, director_pending_ids)
      managed_client_ids = employee.managed_clients.pluck(:id)
      return 0 if managed_client_ids.empty?

      shifts = PayPeriod.shifts_overlapping_period(pay_period)
        .where(employee_id: director_pending_ids)
        .joins(calendar_event: :event_participants)
        .where(
          event_participants: {
            participant_type: "Client",
            participant_id: managed_client_ids,
          },
        )
        .includes(calendar_event: [:recurring_patterns, :event_exceptions])
        .distinct
        .to_a

      pay_period.shift_occurrences(shifts).count { |occurrence| !occurrence.facilitator_approved? }
    end

    def default_host
      ActionMailer::Base.default_url_options[:host] || "localhost"
    end

    def default_port
      ActionMailer::Base.default_url_options[:port]
    end

    def default_protocol
      ActionMailer::Base.default_url_options[:protocol] || "http"
    end
  end
end
