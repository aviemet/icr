module Evv
  # Says what is wrong with the clock record behind a shift's pay. Advisory only:
  # approval and close stay available until the period is finalized.
  class ClockRequirement
    ISSUES = %i[missing open needs_review].freeze

    def self.issue_for(shift, now: Time.current)
      scheduled_end = shift.calendar_event&.ends_at
      return if scheduled_end.blank? || scheduled_end > now

      entry = shift.clock_entry
      return (:missing if required?(shift)) if entry.nil?
      return :open if entry.clocked_in?

      :needs_review if entry.needs_review?
    end

    def self.counts(shifts)
      issues = shifts.filter_map { |shift| issue_for(shift) }.tally
      ISSUES.index_with { |issue| issues.fetch(issue, 0) }
    end

    # Client visits are clocked. Leave and team meetings are paid from the schedule.
    def self.required?(shift)
      return false if Flipper[:evv_clock].off?
      return false if shift.employee_id.blank?
      return false if TimeOff::LeaveKind.leave_slug?(shift.service_type&.slug)

      shift.calendar_event.clients.any?
    end
  end
end
