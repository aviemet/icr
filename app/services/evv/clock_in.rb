module Evv
  class ClockIn
    Result = Data.define(:success?, :clock_entry, :error)

    def self.call(shift:, employee:, latitude: nil, longitude: nil, accuracy_m: nil, timestamp: nil, source: "gps", note: nil)
      new(
        shift: shift,
        employee: employee,
        latitude: latitude,
        longitude: longitude,
        accuracy_m: accuracy_m,
        timestamp: timestamp,
        source: source,
        note: note,
      ).call
    end

    def initialize(shift:, employee:, latitude:, longitude:, accuracy_m:, timestamp:, source:, note:)
      @shift = shift
      @employee = employee
      @latitude = latitude
      @longitude = longitude
      @accuracy_m = accuracy_m
      @timestamp = timestamp
      @source = source.presence || "gps"
      @note = note
    end

    def call
      return failure("Shift is not assigned to this employee.") unless @shift.employee_id == @employee.id
      return failure("Pay period is finalized and locked.") if finalized_period?
      return failure("Shift already has a clock entry.") if @shift.clock_entry.present?
      return failure("You already have an active clocked-in shift.") if active_clock_for_employee?

      recorded_at = Time.current
      clocked_in_at = @timestamp.present? ? Time.zone.parse(@timestamp.to_s) : recorded_at
      geofence = GeofenceCheck.call(shift: @shift, latitude: @latitude, longitude: @longitude)

      entry = ClockEntry.new(
        shift: @shift,
        employee: @employee,
        clocked_in_at: clocked_in_at,
        clock_in_recorded_at: recorded_at,
        clock_in_lat: @latitude,
        clock_in_lng: @longitude,
        clock_in_accuracy_m: @accuracy_m,
        clock_in_distance_m: geofence.distance_m,
        clock_in_source: @source,
        clock_in_geofence_status: geofence.status,
        employee_note: @note.presence,
        status: "clocked_in",
      )

      if entry.save
        Result.new(success?: true, clock_entry: entry, error: nil)
      else
        failure(entry.errors.full_messages.to_sentence)
      end
    end

    private

    def finalized_period?
      @shift.timesheet&.pay_period&.finalized? == true
    end

    def active_clock_for_employee?
      ClockEntry.open_clock.exists?(employee_id: @employee.id)
    end

    def failure(message)
      Result.new(success?: false, clock_entry: nil, error: message)
    end
  end
end
