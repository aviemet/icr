# frozen_string_literal: true

module TimeOff
  class SubmitRequest
    class Error < StandardError; end

    def self.call(employee:, kind:, starts_at:, ends_at:, hours_per_day:, recorded_by: nil, actor_employee: nil)
      new(
        employee: employee,
        kind: kind,
        starts_at: starts_at,
        ends_at: ends_at,
        hours_per_day: hours_per_day,
        recorded_by: recorded_by,
        actor_employee: actor_employee,
      ).call
    end

    def initialize(employee:, kind:, starts_at:, ends_at:, hours_per_day:, recorded_by:, actor_employee:)
      @employee = employee
      @kind = kind.to_s
      @starts_at = starts_at
      @ends_at = ends_at
      @hours_per_day = hours_per_day
      @recorded_by = recorded_by
      @actor_employee = actor_employee
    end

    def call
      raise Error, "invalid kind" unless %w[pto sick].include?(@kind)

      computed = begin
        RequestHours.call(
          starts_at: @starts_at,
          ends_at: @ends_at,
          hours_per_day: @hours_per_day,
        )
      rescue RequestHours::Error => e
        raise Error, e.message
      end

      if record_for_other?
        record_approved_leave(computed)
      else
        TimeOff::Request.create!(
          employee: @employee,
          kind: @kind,
          starts_at: computed.starts_at,
          ends_at: computed.ends_at,
          hours: computed.hours,
          hours_per_day: computed.hours_per_day,
          status: :pending,
        )
      end
    end

    private

    def record_for_other?
      @actor_employee.present? && @employee.id != @actor_employee.id
    end

    def record_approved_leave(computed)
      draft = TimeOff::Request.new(
        employee: @employee,
        kind: @kind,
        starts_at: computed.starts_at,
        ends_at: computed.ends_at,
        hours: computed.hours,
        hours_per_day: computed.hours_per_day,
        status: :pending,
      )
      conflicts = TimeOff::ConflictShifts.call(draft)
      if conflicts.any?
        raise Error, I18n.t(
          "time_off_requests.record_has_conflicts",
          count: conflicts.size,
        )
      end

      ActiveRecord::Base.transaction do
        shift = CreateLeaveShift.call(
          employee: @employee,
          service_type_slug: draft.service_type_slug,
          starts_at: computed.starts_at,
          ends_at: computed.ends_at,
          name: "#{@kind.upcase} leave",
        )

        TimeOff::Request.create!(
          employee: @employee,
          kind: @kind,
          starts_at: computed.starts_at,
          ends_at: computed.ends_at,
          hours: computed.hours,
          hours_per_day: computed.hours_per_day,
          status: :approved,
          reviewed_at: Time.current,
          review_note: I18n.t(
            "time_off_requests.recorded_by",
            name: recorder_name,
          ),
          shift: shift,
        )
      end
    end

    def recorder_name
      @recorded_by&.person&.name.presence ||
        @actor_employee&.name.presence ||
        "manager"
    end
  end
end
