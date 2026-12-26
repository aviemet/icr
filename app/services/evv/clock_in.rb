module Evv
  class ClockIn
    include PayrollGuard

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
      return failure(:not_assigned) unless @shift.employee_id == @employee.id

      recorded_at = Time.current
      punch = PunchTime.call(@timestamp, recorded_at: recorded_at)
      return failure(punch.error) if punch.error
      return Result.new(success?: true, clock_entry: @shift.clock_entry, error: nil) if resent?(punch.time)

      return failure(:period_finalized) if finalized_period?(@shift)
      return failure(:already_clocked) if @shift.clock_entry.present?
      return failure(:already_active) if active_clock_for_employee?

      clocked_in_at = punch.time
      return failure(:too_early, time: Formatters.sir_time(opens_at)) if clocked_in_at < opens_at
      return failure(:shift_ended) if clocked_in_at > @shift.ends_at

      geofence = GeofenceCheck.call(shift: @shift, latitude: @latitude, longitude: @longitude, accuracy_m: @accuracy_m)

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

      return invalid(entry) unless ClockEntry.transaction(requires_new: true) { entry.save }

      Result.new(success?: true, clock_entry: entry, error: nil)
    rescue ActiveRecord::RecordNotUnique
      # Two punches raced past the checks above; the unique indexes kept the first.
      failure(ClockEntry.exists?(shift_id: @shift.id) ? :already_clocked : :already_active)
    end

    private

    def active_clock_for_employee?
      ClockEntry.open_clock.exists?(employee_id: @employee.id)
    end

    # A device that never heard the answer sends the same punch again.
    def resent?(time)
      @timestamp.present? && @shift.clock_entry&.clocked_in_at == time
    end

    def opens_at
      @shift.starts_at - Setting.evv_early_clock_in_minutes.to_i.minutes
    end

    def invalid(entry)
      Result.new(success?: false, clock_entry: nil, error: entry.errors.full_messages.to_sentence)
    end

    def failure(key, **)
      Result.new(success?: false, clock_entry: nil, error: I18n.t("evv.errors.#{key}", **))
    end
  end
end
