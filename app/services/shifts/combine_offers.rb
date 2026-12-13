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
      return false if finalized_period?(earlier) || finalized_period?(later)

      true
    end

    def initialize(shifts:)
      @shifts = Array(shifts).uniq
    end

    def offers
      ordered = @shifts.sort_by { |shift| shift.calendar_event.starts_at }
      ordered.each_cons(2).filter_map do |earlier, later|
        next unless self.class.combinable?(earlier, later)

        serialize(earlier, later)
      end
    end

    class << self
      private

      def neighbor_shifts(shift)
        event = shift.calendar_event
        return [] if event.blank?

        client_ids = event.clients.map(&:id)
        scope = Shift.joins(:calendar_event).includes(calendar_event: :clients).where(employee_id: shift.employee_id)
        scope = scope.where(service_type_id: shift.service_type_id)
        candidates = scope.select do |candidate|
          candidate.calendar_event.clients.map(&:id).sort == client_ids.sort
        end
        candidates.select do |candidate|
          candidate.id == shift.id || abutting?(shift, candidate) || abutting?(candidate, shift)
        end
      end

      def shifts_for_clients(clients)
        client_ids = Array(clients).map(&:id)
        return [] if client_ids.empty?

        event_ids = EventParticipant.where(participant_type: "Client", participant_id: client_ids).select(:calendar_event_id)
        Shift.joins(:calendar_event).includes(calendar_event: :clients).where(calendar_event_id: event_ids).to_a
      end

      def abutting?(earlier, later)
        earlier.calendar_event.ends_at == later.calendar_event.starts_at
      end

      def same_assignment?(earlier, later)
        earlier.employee_id.present? &&
          earlier.employee_id == later.employee_id &&
          earlier.service_type_id == later.service_type_id &&
          earlier.calendar_event.clients.map(&:id).sort == later.calendar_event.clients.map(&:id).sort
      end

      def unapproved?(shift)
        return false if shift.timesheet&.approved_at.present?
        return false if shift.occurrence_approvals.exists?

        true
      end

      def finalized_period?(shift)
        return true if shift.timesheet&.pay_period&.finalized?

        event = shift.calendar_event
        return false if event&.starts_at.blank?

        period_start_date, = Payroll::Period.period_dates(event.starts_at.to_date)
        period = PayPeriod.where(starts_at: period_start_date.in_time_zone.beginning_of_day.all_day).first
        period&.finalized? || false
      end
    end

    private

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
