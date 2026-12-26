class ClockEntriesController < ApplicationController
  include FeatureFlagged

  require_feature :evv_clock

  # @route GET /clock (clock)
  def index
    authorize ClockEntry, :index?

    employee = current_user.person&.employee
    today_range = Time.zone.today.all_day

    today_shifts = if employee.present?
                     Shift
                       .where(employee_id: employee.id)
                       .joins(:calendar_event)
                       .where("calendar_events.starts_at < ? AND calendar_events.ends_at > ?", today_range.end, today_range.begin)
                       .includes(:clock_entry, :service_type, calendar_event: { clients: :person })
                       .order("calendar_events.starts_at ASC")
                   else
                     Shift.none
                   end

    active_entry = employee.present? ? ClockEntry.open_clock.includes(shift: { calendar_event: { clients: :person } }).find_by(employee_id: employee.id) : nil

    flagged_entries = if employee.present?
                        ClockEntry
                          .needs_review
                          .where(employee_id: employee.id)
                          .includes(employee: :person, shift: { calendar_event: { clients: :person } })
                          .order(clocked_in_at: :desc)
                          .limit(10)
                      else
                        ClockEntry.none
                      end

    render inertia: "Clock", props: {
      today_shifts: today_shifts.map { |shift| serialize_shift(shift) },
      active_entry: active_entry ? ClockEntrySerializer.one(active_entry) : nil,
      flagged_entries: ClockEntrySerializer.many(flagged_entries),
      missed_visits: Shifts::MissedVisitSerializer.many(
        employee.present? ? Evv::MissingPunches.call(Shift.where(employee_id: employee.id)) : [],
      ),
      revision_reasons: Setting.evv_revision_reasons,
      geofence_radius_meters: Setting.evv_geofence_radius_meters,
    }
  end

  # @route POST /clock/entries (clock_entries)
  def create
    authorize ClockEntry, :create?

    employee = current_user.person&.employee
    shift = Shift.find(params.expect(:shift_id))
    result = Evv::ClockIn.call(
      shift: shift,
      employee: employee,
      latitude: params[:latitude],
      longitude: params[:longitude],
      accuracy_m: params[:accuracy_m],
      timestamp: params[:timestamp],
      source: params[:source],
      note: params[:note],
    )

    if result.success?
      render json: { clock_entry: ClockEntrySerializer.one(result.clock_entry) }, status: :created
    else
      render json: { error: result.error }, status: :unprocessable_content
    end
  end

  # Keyed by shift so a device that clocked in offline can queue its clock-out too.
  # @route PATCH /clock/shifts/:shift_id/clock_out (clock_out_shift)
  def clock_out
    entry = ClockEntry.find_by(shift_id: params.expect(:shift_id))
    if entry.nil?
      authorize ClockEntry, :create?
      return render json: { error: t("evv.errors.not_clocked_in") }, status: :unprocessable_content
    end
    authorize entry, :clock_out?

    employee = current_user.person&.employee || entry.employee
    result = Evv::ClockOut.call(
      clock_entry: entry,
      employee: employee,
      latitude: params[:latitude],
      longitude: params[:longitude],
      accuracy_m: params[:accuracy_m],
      timestamp: params[:timestamp],
      source: params[:source],
      note: params[:note],
    )

    if result.success?
      render json: { clock_entry: ClockEntrySerializer.one(result.clock_entry) }, status: :ok
    else
      render json: { error: result.error }, status: :unprocessable_content
    end
  end

  # @route POST /clock/shifts/:shift_id/missed_visit (missed_visit_shift)
  def missed_visit
    shift = Shift.find(params.expect(:shift_id))
    authorize ClockEntry.new(shift_id: shift.id, employee_id: shift.employee_id), :report_missed?

    result = Evv::RecordMissedVisit.call(
      shift: shift,
      starts_at: params[:starts_at],
      ends_at: params[:ends_at],
      revision_reason_code: params[:revision_reason_code],
      note: params[:note],
    )

    if result.success?
      redirect_to clock_path, notice: t("evv.missed_visit_submitted")
    else
      redirect_to clock_path, alert: result.error
    end
  end

  # @route PATCH /clock/entries/:id/note (note_clock_entry)
  def update_note
    entry = ClockEntry.find(params.expect(:id))
    authorize entry, :update_note?

    result = Evv::Reconcile.call(
      clock_entry: entry,
      employee_note: params[:employee_note].to_s,
    )

    if result.success?
      render json: { clock_entry: ClockEntrySerializer.one(result.clock_entry) }, status: :ok
    else
      render json: { error: result.error }, status: :unprocessable_content
    end
  end

  private

  def serialize_shift(shift)
    {
      id: shift.id,
      starts_at: shift.calendar_event&.starts_at,
      clock_in_opens_at: shift.starts_at - Setting.evv_early_clock_in_minutes.to_i.minutes,
      ends_at: shift.calendar_event&.ends_at,
      service_type_name: shift.service_type&.name,
      client_names: (shift.calendar_event&.clients || []).map { |client| client.person&.name }.compact,
      clock_entry: shift.clock_entry ? ClockEntrySerializer.one(shift.clock_entry) : nil,
    }
  end
end
