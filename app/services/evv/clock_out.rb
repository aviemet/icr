module Evv
  class ClockOut
    include PayrollGuard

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
      return failure(:not_owner) unless @clock_entry.employee_id == @employee.id

      recorded_at = Time.current
      punch = PunchTime.call(@timestamp, recorded_at: recorded_at)
      return failure(punch.error) if punch.error
      return Result.new(success?: true, clock_entry: @clock_entry, error: nil) if resent?(punch.time)

      return failure(:not_clocked_in) unless @clock_entry.clocked_in?
      return failure(:period_finalized) if finalized_period?(@clock_entry.shift)

      geofence = GeofenceCheck.call(
        shift: @clock_entry.shift, latitude: @latitude, longitude: @longitude, accuracy_m: @accuracy_m,
      )

      @clock_entry.assign_attributes(
        clocked_out_at: punch.time,
        clock_out_recorded_at: recorded_at,
        clock_out_lat: @latitude,
        clock_out_lng: @longitude,
        clock_out_accuracy_m: @accuracy_m,
        clock_out_distance_m: geofence.distance_m,
        clock_out_source: @source,
        clock_out_geofence_status: geofence.status,
        employee_note: merged_note,
      )
      flagged = @clock_entry.review_reasons.any?
      @clock_entry.assign_attributes(
        variance_minutes: @clock_entry.duration_variance_minutes,
        status: flagged ? "needs_review" : "verified",
        verified_at: flagged ? nil : recorded_at,
      )

      if @clock_entry.save
        invalidate_payroll!(@clock_entry.shift)
        Result.new(success?: true, clock_entry: @clock_entry, error: nil)
      else
        Result.new(success?: false, clock_entry: @clock_entry, error: @clock_entry.errors.full_messages.to_sentence)
      end
    end

    private

    # A device that never heard the answer sends the same punch again.
    def resent?(time)
      @timestamp.present? && @clock_entry.clocked_out_at == time
    end

    def merged_note
      return @clock_entry.employee_note if @note.blank?
      return @note if @clock_entry.employee_note.blank?

      "#{@clock_entry.employee_note}\n#{@note}"
    end

    def failure(key)
      Result.new(success?: false, clock_entry: @clock_entry, error: I18n.t("evv.errors.#{key}"))
    end
  end
end
