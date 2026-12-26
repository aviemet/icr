module Evv
  # Tells the employee, then their supervisors, that a visit has started with no clock-in received.
  class RemindMissingClockIns
    include PunchReminder

    RULE_KEY = "clock_in_missing".freeze
    EMPLOYEE_GRACE = 15.minutes
    TEAM_GRACE = 30.minutes
    LOOKBACK = 2.hours

    def self.call
      new.call
    end

    def call
      return if Flipper[:evv_clock].off?

      rule = NotificationRule.for(RULE_KEY)
      return unless rule.enabled?

      started_shifts.find_each { |shift| remind(shift, rule) if ClockRequirement.required?(shift) }
    end

    private

    def started_shifts
      Shift
        .where(calendar_event_id: Calendar::Event.where(starts_at: LOOKBACK.ago..EMPLOYEE_GRACE.ago).select(:id))
        .where.not(id: ClockEntry.select(:shift_id))
        .preload(:service_type, employee: :person, calendar_event: :clients)
    end

    def remind(shift, rule)
      own, team = split_audience(rule, shift)
      deliver(shift, own, copy: "own", href: url_helpers.clock_path)
      return if shift.starts_at > TEAM_GRACE.ago

      deliver(shift, team, copy: "team", href: url_helpers.schedule_client_path(shift.calendar_event.clients.first))
    end

    def deliver(shift, recipients, copy:, href:)
      publish(RULE_KEY, subject: shift, shift: shift, recipients: recipients, copy: copy, time: shift.starts_at, href: href)
    end
  end
end
