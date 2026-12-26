module Evv
  # Tells the attendant and their supervisors once that a finished shift is still clocked in.
  class RemindMissingClockOuts
    include PunchReminder

    RULE_KEY = "clock_out_missing".freeze
    GRACE = 30.minutes

    def self.call
      new.call
    end

    def call
      return if Flipper[:evv_clock].off?

      rule = NotificationRule.for(RULE_KEY)
      return unless rule.enabled?

      overdue_entries.find_each { |entry| remind(entry, rule) }
    end

    private

    def overdue_entries
      ClockEntry
        .open_clock
        .joins(shift: :calendar_event)
        .where(calendar_events: { ends_at: ...GRACE.ago })
        .preload(shift: { employee: :person, calendar_event: :clients })
    end

    def remind(entry, rule)
      own, team = split_audience(rule, entry.shift)
      deliver(entry, own, copy: "own", href: url_helpers.clock_path)
      deliver(entry, team, copy: "team", href: url_helpers.evv_review_path(entry: entry.id))
    end

    def deliver(entry, recipients, copy:, href:)
      publish(RULE_KEY, subject: entry, shift: entry.shift, recipients: recipients, copy: copy, time: entry.shift.ends_at, href: href)
    end
  end
end
