# frozen_string_literal: true

class Dashboard::Stats
  ActivityItem = Struct.new(:kind, :id, :name, :created_at, keyword_init: true) do
    def to_h
      { kind: kind, id: id, name: name, created_at: created_at }
    end
  end

  PendingTermination = Struct.new(:id, :slug, :name, :inactive_at, keyword_init: true) do
    def to_h
      { id: id, slug: slug, name: name, inactive_at: inactive_at }
    end
  end

  OpenShiftItem = Struct.new(:client_name, :client_slug, :starts_at, :ends_at, keyword_init: true) do
    def to_h
      {
        client_name: client_name,
        client_slug: client_slug,
        starts_at: starts_at,
        ends_at: ends_at,
      }
    end
  end

  MyShift = Struct.new(
    :shift_id,
    :client_name,
    :client_slug,
    :service_type_name,
    :starts_at,
    :ends_at,
    :shift_notes_allowed,
    :note_status,
    :med_pass_client_slug,
    keyword_init: true,
  ) do
    def to_h
      {
        shift_id: shift_id,
        client_name: client_name,
        client_slug: client_slug,
        service_type_name: service_type_name,
        starts_at: starts_at,
        ends_at: ends_at,
        shift_notes_allowed: shift_notes_allowed,
        note_status: note_status,
        med_pass_client_slug: med_pass_client_slug,
      }
    end
  end

  MY_SHIFTS_LIMIT = 6

  Payload = Struct.new(
    :active_client_count,
    :inactive_client_count,
    :active_team_count,
    :hiring_pipeline_count,
    :week_tracked_hours,
    :pending_timesheet_count,
    :open_shift_count,
    :staffing_visible,
    :open_shifts,
    :my_shifts,
    :activity_items,
    :pending_terminations,
    :on_call,
    keyword_init: true,
  ) do
    def to_h
      {
        active_client_count: active_client_count,
        inactive_client_count: inactive_client_count,
        active_team_count: active_team_count,
        hiring_pipeline_count: hiring_pipeline_count,
        week_tracked_hours: week_tracked_hours,
        pending_timesheet_count: pending_timesheet_count,
        open_shift_count: open_shift_count,
        staffing_visible: staffing_visible,
        open_shifts: open_shifts.map(&:to_h),
        my_shifts: my_shifts.map(&:to_h),
        activity_items: activity_items.map(&:to_h),
        pending_terminations: pending_terminations.map(&:to_h),
        on_call: on_call,
      }
    end
  end

  def initialize(user)
    @user = user
  end

  def payload
    Payload.new(
      active_client_count: active_client_count,
      inactive_client_count: inactive_client_count,
      active_team_count: active_team_count,
      hiring_pipeline_count: hiring_pipeline_count,
      week_tracked_hours: week_tracked_hours_total,
      pending_timesheet_count: pending_timesheet_count,
      open_shift_count: open_shift_count,
      staffing_visible: staffing_visible?,
      open_shifts: open_shifts_payload,
      my_shifts: my_shifts_payload,
      activity_items: activity_items_payload,
      pending_terminations: pending_terminations_payload,
      on_call: OnCall::CurrentAssignment.call,
    )
  end

  private

  attr_reader :user

  def clients_scope
    @clients_scope ||= user ? Pundit.policy_scope(user, Client) : Client.none
  end

  def employees_scope
    @employees_scope ||= user ? Pundit.policy_scope(user, Employee) : Employee.none
  end

  def timesheets_scope
    @timesheets_scope ||= user ? Pundit.policy_scope(user, Timesheet) : Timesheet.none
  end

  def today
    Time.zone.today
  end

  def active_client_count
    clients_scope.where(
      "clients.active_at IS NOT NULL AND (clients.inactive_at IS NULL OR clients.inactive_at > ?)",
      today,
    ).count
  end

  def inactive_client_count
    clients_scope.where(
      "NOT (clients.active_at IS NOT NULL AND (clients.inactive_at IS NULL OR clients.inactive_at > ?))",
      today,
    ).count
  end

  def active_team_count
    employees_scope.actively_employed.where(
      "employees.active_at IS NOT NULL AND (employees.inactive_at IS NULL OR employees.inactive_at > ?)",
      today,
    ).count
  end

  def hiring_pipeline_count
    employees_scope.open_hiring.count
  end

  def staffing_visible?
    open_visibility.can_view?
  end

  def open_visibility
    @open_visibility ||= Shifts::OpenVisibility.new(user)
  end

  def open_shift_count
    open_visibility.future_open_count
  end

  def open_shifts_payload
    open_visibility.future_open_shifts.first(5).map { |gap| serialize_open_shift(gap) }
  end

  def serialize_open_shift(gap)
    OpenShiftItem.new(
      client_name: gap.client.person&.name.to_s.presence || I18n.t("views.dashboard.staffing.open_shift"),
      client_slug: gap.client.slug.to_s,
      starts_at: gap.starts_at.iso8601,
      ends_at: gap.ends_at.iso8601,
    )
  end

  def my_shifts_payload
    employee = user&.person&.employee
    return [] if employee.blank?

    now = Time.zone.now
    shifts = Shift.assigned
      .where(employee_id: employee.id)
      .joins(:calendar_event)
      .where("calendar_events.ends_at > ? AND calendar_events.starts_at < ?", 7.days.ago.beginning_of_day, 14.days.from_now)
      .order("calendar_events.starts_at ASC")
      .includes(:service_type, :shift_notes, calendar_event: { clients: :person })
      .to_a

    past_needing_notes = shifts.select do |shift|
      shift.ends_at <= now && shift.service_type&.allows_shift_notes? && shift.service_note_status != "submitted"
    end
    current_and_upcoming = shifts.select { |shift| shift.ends_at > now }

    listed = (past_needing_notes + current_and_upcoming).first(MY_SHIFTS_LIMIT)
    med_pass_ids = med_pass_client_ids(listed)
    listed.map { |shift| serialize_my_shift(shift, med_pass_ids) }
  end

  def med_pass_client_ids(shifts)
    return Set.new unless Flipper.enabled?(:medication_administration, user)
    return Set.new unless Pundit.policy(user, Mar::Administration).med_pass?

    client_ids = shifts.flat_map { |shift| shift.calendar_event&.clients&.map(&:id) || [] }.uniq
    return Set.new if client_ids.empty?

    access = Mar::Access.new(user)
    medicated_ids = Prescription.med_pass_eligible_on(Mar.time_zone.today).where(client_id: client_ids).distinct.pluck(:client_id)
    shifts.flat_map { |shift| shift.calendar_event&.clients || [] }
      .uniq(&:id)
      .select { |client| medicated_ids.include?(client.id) && access.record_for?(client) }
      .to_set(&:id)
  end

  def serialize_my_shift(shift, med_pass_ids = Set.new)
    clients = shift.calendar_event&.clients || []
    client_names = clients.filter_map { |client| client.person&.name.presence }
    med_pass_client = clients.find { |client| med_pass_ids.include?(client.id) }
    MyShift.new(
      shift_id: shift.id,
      client_name: client_names.presence&.join(", ") || shift.calendar_event&.name.presence || shift.service_type&.name.to_s,
      client_slug: clients.first&.slug.presence,
      service_type_name: shift.service_type&.name.to_s,
      starts_at: shift.starts_at.iso8601,
      ends_at: shift.ends_at.iso8601,
      shift_notes_allowed: shift.service_type&.allows_shift_notes? == true,
      note_status: shift.service_note_status,
      med_pass_client_slug: med_pass_client&.slug,
    )
  end

  def activity_items_payload
    client_rows = clients_scope.includes(:person).order(created_at: :desc).limit(5).map do |client|
      ActivityItem.new(
        kind: "client",
        id: client.id,
        name: client.person&.name.to_s,
        created_at: client.created_at.iso8601,
      )
    end
    employee_rows = employees_scope.includes(:person).order(created_at: :desc).limit(5).map do |employee|
      ActivityItem.new(
        kind: "employee",
        id: employee.id,
        name: employee.person&.name.to_s,
        created_at: employee.created_at.iso8601,
      )
    end
    (client_rows + employee_rows)
      .sort_by { |row| Time.zone.parse(row.created_at) }
      .reverse
      .first(5)
  end

  def week_tracked_hours_total
    range_start = Time.zone.now.beginning_of_week
    range_end = Time.zone.now.end_of_week
    employee_ids = employees_scope.pluck(:id)
    return 0.0 if employee_ids.empty?

    clipped_hours_sql = ActiveRecord::Base.sanitize_sql_array([
      "EXTRACT(EPOCH FROM (LEAST(calendar_events.ends_at, ?) - GREATEST(calendar_events.starts_at, ?))) / 3600.0",
      range_end,
      range_start,
    ])

    Calendar::Event.for_schedule_range(range_start, range_end)
      .joins(:shift)
      .merge(Shift.assigned.where(employee_id: employee_ids))
      .sum(Arel.sql(clipped_hours_sql))
      .to_f
  end

  def pending_timesheet_count
    period_start_date, period_end_date = Payroll::Period.period_dates
    pay_period = PayPeriod.for_period_dates(period_start_date, period_end_date)
    return 0 unless pay_period

    timesheets_scope
      .where(pay_period_id: pay_period.id, approved_at: nil)
      .count
  end

  def can_view_pending_terminations?
    return false if user.blank?
    return true if user.admin?

    job_title = user.person&.employee&.job_title
    job_title&.has_role?(:update, Employee) || false
  end

  def pending_terminations_payload
    return [] unless can_view_pending_terminations?

    employees_scope
      .pending_termination
      .includes(:person)
      .order(:inactive_at)
      .map do |employee|
        PendingTermination.new(
          id: employee.id,
          slug: employee.slug,
          name: employee.person&.name.to_s,
          inactive_at: employee.inactive_at.iso8601,
        )
      end
  end
end
