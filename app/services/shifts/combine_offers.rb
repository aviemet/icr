module Shifts
  class CombineOffers
    Offer = Struct.new(
      :earlier_shift_id,
      :later_shift_id,
      :employee_id,
      :employee_name,
      :starts_at,
      :ends_at,
      :service_type_id,
      :client_ids,
      keyword_init: true,
    )

    PRELOADS = [
      :occurrence_approvals,
      :clock_entry,
      { employee: :person, timesheet: :pay_period, calendar_event: :clients },
    ].freeze

    def self.for_shift(shift)
      new(shifts: neighbor_shifts(shift)).offers.select do |offer|
        [offer.earlier_shift_id, offer.later_shift_id].include?(shift.id)
      end
    end

    def self.for_clients(clients)
      new(shifts: shifts_for_clients(clients)).offers
    end

    def self.combinable?(earlier, later)
      return false if earlier.blank? || later.blank?
      return false if earlier.id == later.id
      return false unless abutting?(earlier, later)
      return false unless same_assignment?(earlier, later)
      return false unless unapproved?(earlier) && unapproved?(later)
      return false if earlier.clock_entry.present? || later.clock_entry.present?
      return false if finalized_period?(earlier) || finalized_period?(later)

      true
    end

    def initialize(shifts:)
      @shifts = Array(shifts).uniq
    end

    def offers
      @shifts
        .group_by { |shift| self.class.assignment_key(shift) }
        .flat_map { |_key, shifts| offers_within(shifts) }
        .sort_by(&:starts_at)
    end

    class << self
      def assignment_key(shift)
        [shift.employee_id, shift.service_type_id, shift.calendar_event.clients.map(&:id).sort]
      end

      private

      def neighbor_shifts(shift)
        event = shift.calendar_event
        return [] if event.blank? || shift.employee_id.blank?

        Shift
          .joins(:calendar_event)
          .where(employee_id: shift.employee_id, service_type_id: shift.service_type_id)
          .where(
            "shifts.id = :id OR calendar_events.ends_at = :starts_at OR calendar_events.starts_at = :ends_at",
            id: shift.id,
            starts_at: event.starts_at,
            ends_at: event.ends_at,
          )
          .preload(PRELOADS)
          .to_a
      end

      def shifts_for_clients(clients)
        client_ids = Array(clients).map(&:id)
        return [] if client_ids.empty?

        event_ids = EventParticipant.where(participant_type: "Client", participant_id: client_ids).select(:calendar_event_id)
        Shift
          .left_joins(:timesheet)
          .where(calendar_event_id: event_ids, timesheets: { approved_at: nil })
          .where.not(employee_id: nil)
          .preload(PRELOADS)
          .to_a
      end

      def abutting?(earlier, later)
        earlier.calendar_event.ends_at == later.calendar_event.starts_at
      end

      def same_assignment?(earlier, later)
        earlier.employee_id.present? &&
          assignment_key(earlier) == assignment_key(later)
      end

      def unapproved?(shift)
        return false if shift.timesheet&.approved_at.present?
        return false if shift.occurrence_approvals.any?

        true
      end

      def finalized_period?(shift)
        return true if shift.timesheet&.pay_period&.finalized?

        starts_at = shift.calendar_event&.starts_at
        starts_at.present? && PayPeriod.finalized_covering?(starts_at)
      end
    end

    private

    def offers_within(shifts)
      shifts
        .sort_by { |shift| shift.calendar_event.starts_at }
        .each_cons(2)
        .filter_map { |earlier, later| serialize(earlier, later) if self.class.combinable?(earlier, later) }
    end

    def serialize(earlier, later)
      Offer.new(
        earlier_shift_id: earlier.id,
        later_shift_id: later.id,
        employee_id: earlier.employee_id,
        employee_name: earlier.employee&.name,
        starts_at: earlier.calendar_event.starts_at,
        ends_at: later.calendar_event.ends_at,
        service_type_id: earlier.service_type_id,
        client_ids: earlier.calendar_event.clients.map(&:id),
      )
    end
  end
end
