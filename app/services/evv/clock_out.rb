module Evv
  class ClockOut
    Result = Data.define(:success?, :clock_entry, :error)

    def self.call(clock_entry:, employee:, latitude: nil, longitude: nil, accuracy_m: nil, timestamp: nil, source: "gps",
                  note: nil)
      new(
        clock_entry: clock_entry,
        employee: employee,
        latitude: latitude,
        longitude: longitude,
        accuracy_m: accuracy_m,
        timestamp: timestamp,
        source: source,
        note: note,
      ).call
    end

    def initialize(clock_entry:, employee:, latitude:, longitude:, accuracy_m:, timestamp:, source:, note:)
      @clock_entry = clock_entry
      @employee = employee
      @latitude = latitude
      @longitude = longitude
      @accuracy_m = accuracy_m
      @timestamp = timestamp
      @source = source.presence || "gps"
      @note = note
    end

    def call
      return failure("Clock entry does not belong to this employee.") unless @clock_entry.employee_id == @employee.id
      return failure("Shift is not currently clocked in.") unless @clock_entry.clocked_in?
      return failure("Pay period is finalized and locked.") if finalized_period?

      recorded_at = Time.current
      clocked_out_at = @timestamp.present? ? Time.zone.parse(@timestamp.to_s) : recorded_at
      geofence = GeofenceCheck.call(shift: @clock_entry.shift, latitude: @latitude, longitude: @longitude)
      variance = compute_variance_minutes(clocked_out_at)
      flagged = needs_review?(geofence: geofence, variance: variance)

      @clock_entry.assign_attributes(
        clocked_out_at: clocked_out_at,
        clock_out_recorded_at: recorded_at,
        clock_out_lat: @latitude,
        clock_out_lng: @longitude,
        clock_out_accuracy_m: @accuracy_m,
        clock_out_distance_m: geofence.distance_m,
        clock_out_source: @source,
        clock_out_geofence_status: geofence.status,
        variance_minutes: variance,
        employee_note: merged_note,
        status: flagged ? "needs_review" : "verified",
        verified_at: flagged ? nil : recorded_at,
      )

      if @clock_entry.save
        invalidate_payroll!
        Result.new(success?: true, clock_entry: @clock_entry, error: nil)
      else
        failure(@clock_entry.errors.full_messages.to_sentence)
      end
    end

    private

    def finalized_period?
      @clock_entry.shift.timesheet&.pay_period&.finalized? == true
    end

    def compute_variance_minutes(clocked_out_at)
      event = @clock_entry.shift.calendar_event
      return 0 if event.blank? || event.starts_at.blank? || event.ends_at.blank?

      scheduled_minutes = ((event.ends_at - event.starts_at) / 60.0).round
      actual_minutes = ((clocked_out_at - @clock_entry.clocked_in_at) / 60.0).round
      actual_minutes - scheduled_minutes
    end

    def needs_review?(geofence:, variance:)
      return true if @clock_entry.clock_in_geofence_status != "in_range"
      return true unless geofence.in_range?
      return true if @clock_entry.clock_in_source != "gps" || @source != "gps"

      variance.abs > Setting.evv_variance_threshold_minutes.to_i
    end

    def merged_note
      return @clock_entry.employee_note if @note.blank?
      return @note if @clock_entry.employee_note.blank?

      "#{@clock_entry.employee_note}\n#{@note}"
    end

    def invalidate_payroll!
      pay_period = @clock_entry.shift.timesheet&.pay_period
      pay_period&.invalidate_calculation!
      @clock_entry.shift.invalidate_approvals! if @clock_entry.shift.respond_to?(:invalidate_approvals!)
    end

    def failure(message)
      Result.new(success?: false, clock_entry: @clock_entry, error: message)
    end
  end
end
