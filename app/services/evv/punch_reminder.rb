module Evv
  # Shared delivery for missing-punch reminders: the employee and their supervisors
  # each get their own wording and link, once per subject.
  module PunchReminder
    private

    # Returns [the employee's own login, everyone else], each as user => channels.
    def split_audience(rule, shift)
      audience = Notifications::Audience.call(rule, clients: shift.calendar_event.clients, employee: shift.employee)
      audience.partition { |user, _channels| user.person == shift.employee.person }.map(&:to_h)
    end

    def publish(rule_key, subject:, shift:, recipients:, copy:, time:, href:)
      return if recipients.empty?

      Notifications::Publish.call(
        rule: rule_key,
        recipients: recipients,
        kind: rule_key,
        severity: "warning",
        title: I18n.t("evv.#{rule_key}.#{copy}_title", employee: shift.employee.person.name),
        body: I18n.t("evv.#{rule_key}.#{copy}_body", time: Formatters.sir_time(time.in_time_zone(Setting.default_timezone))),
        href: href,
        subject: subject,
        dedupe_key: "#{rule_key}_#{subject.id}",
      )
    end

    def url_helpers
      Rails.application.routes.url_helpers
    end
  end
end
