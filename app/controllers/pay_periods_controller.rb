class PayPeriodsController < ApplicationController
  include Searchable

  expose :pay_period, id: -> { params[:slug] }, find_by: :slug
  expose :employees, -> {
    search(
      Employee.includes_roster
        .where(id: pay_period.assigned_shifts.select(:employee_id))
        .order("employees.id"),
    )
  }

  # @route GET /payroll (payroll_periods)
  def index
    unless policy(PayPeriod).index?
      authorize PayPeriod, :own_index?
      redirect_to my_payroll_periods_path
      return
    end

    authorize PayPeriod
    period_start, period_end = Payroll::Period.period_dates
    current_period = PayPeriod.where(starts_at: period_start.in_time_zone.all_day).order(:created_at).first
    if current_period.blank?
      Payroll::EnsurePeriods.call
      current_period = PayPeriod.where(starts_at: period_start.in_time_zone.all_day).order(:created_at).first ||
        PayPeriod.for_period_dates(period_start, period_end)
    end

    current_summary = Payroll::PeriodSummary.current_summary(current_period)
    eligibility = Payroll::FinalizeEligibility.call(current_period, summary: current_summary)
    recent_periods = PayPeriod.recent_first.limit(10)

    director_access = policy(current_period).director_access?

    render inertia: "PayPeriods/Index", props: {
      current_period: -> { current_period.render },
      current_summary: -> { current_summary },
      can_finalize: -> { eligibility[:can_finalize] && director_access },
      can_calculate: -> { eligibility[:can_calculate] && director_access },
      finalize_blocked_reason: -> { eligibility[:finalize_blocked_reason] },
      can_export: -> { eligibility[:can_export] && director_access },
      calculation_invalidated: -> { current_period.calculation_invalidated? },
      periods: -> {
        recent_periods.map { |period| Payroll::PeriodSummary.home_row(period) }
      },
    }
  end

  # @route GET /payroll/mine (my_payroll_periods)
  def mine
    authorize PayPeriod, :own_index?
    employee = current_user.person.employee
    paginated_timesheets = paginate(Payroll::EmployeePeriodHistory.timesheets_for(employee), :my_pay_periods)

    render inertia: "PayPeriods/Mine", props: {
      employee: -> { employee.render(:index) },
      periods: -> { Payroll::EmployeePeriodHistory.call(employee, paginated_timesheets) },
      pagination: -> { pagination_data(paginated_timesheets) },
    }
  end

  # @route GET /payroll/periods/:slug (period)
  def show
    authorize pay_period
    unless policy(pay_period).director_access?
      redirect_to clients_period_path(pay_period)
      return
    end

    pay_period.sync_shifts! unless pay_period.finalized?

    context = period_context
    live_summary = context.live_summary
    display_summary = context.display_summary
    eligibility = context.eligibility
    paginated_employees = paginate(employees, :employees)
    queue = Payroll::EmployeeQueue.call(
      period: pay_period,
      employees: paginated_employees,
      total_count: employees.count,
      pagination: pagination_data(paginated_employees),
      exception_counts: live_summary[:exception_counts],
      hours: context.hours,
      occurrences: context.occurrences,
    )

    render inertia: "PayPeriods/Show", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { pay_period.period_dates_iso },
      payroll_due_date: -> { display_summary[:payroll_due_date] },
      approval_window_open: -> { display_summary[:approval_window_open] },
      run_status: -> { pay_period.run_status },
      finalized: -> { pay_period.finalized? },
      can_approve: -> { eligibility[:can_approve] && policy(pay_period).director_access? },
      can_finalize: -> { eligibility[:can_finalize] },
      can_calculate: -> { eligibility[:can_calculate] && policy(pay_period).director_access? },
      finalize_blocked_reason: -> { eligibility[:finalize_blocked_reason] },
      can_export: -> { eligibility[:can_export] },
      can_view_clients: -> { true },
      can_view_ihss: -> { policy(pay_period).director_access? && Setting.ihss_assignment_mode == Setting::IHSS_ASSIGNMENT_MODES[:period] },
      calculation_invalidated: -> { pay_period.calculation_invalidated? },
      summary: -> {
        display_summary.slice(
          :total_count,
          :approved_count,
          :pending_count,
          :flagged_count,
          :facilitator_pending_shift_count,
        )
      },
      adjustments: -> { pay_period.adjustments.order(created_at: :desc).limit(50).map(&:render) },
      ihss_assignment_mode: -> { Setting.ihss_assignment_mode },
      **queue.transform_values { |value| -> { value } },
    }
  end

  # @route GET /payroll/periods/:slug/clients (clients_period)
  def clients
    authorize pay_period, :show?
    pay_period.sync_shifts! unless pay_period.finalized?

    client_scope = Payroll::ClientScopeForUser.call(user: current_user, period: pay_period)
    client_ids = client_scope.pluck(:id)
    context = period_context
    summary = context.live_summary
    queue = Payroll::ClientPeriodQueue.call(period: pay_period, client_ids: client_ids)
    ihss = context.ihss_usage(client_ids: client_ids)

    eligibility = context.eligibility
    director_access = policy(pay_period).director_access?

    render inertia: "PayPeriods/Clients", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { pay_period.period_dates_iso },
      payroll_due_date: -> { summary[:payroll_due_date] },
      run_status: -> { pay_period.run_status },
      finalized: -> { pay_period.finalized? },
      can_facilitator_approve: -> { !pay_period.finalized? && policy(pay_period).facilitator_approve? },
      can_view_employees: -> { director_access },
      can_view_ihss: -> { director_access && Setting.ihss_assignment_mode == Setting::IHSS_ASSIGNMENT_MODES[:period] },
      can_calculate: -> { eligibility[:can_calculate] && director_access },
      can_finalize: -> { eligibility[:can_finalize] && director_access },
      can_export: -> { eligibility[:can_export] && director_access },
      finalize_blocked_reason: -> { eligibility[:finalize_blocked_reason] },
      calculation_invalidated: -> { pay_period.calculation_invalidated? },
      summary: -> { summary.slice(*Payroll::PeriodSummary::SHOW_COUNT_KEYS) },
      period_clients: -> { queue[:period_clients] },
      pending_shift_count_by_client: -> { queue[:pending_shift_count_by_client] },
      reviewed_shift_count_by_client: -> { queue[:reviewed_shift_count_by_client] },
      total_shift_count_by_client: -> { queue[:total_shift_count_by_client] },
      ihss_hours_by_client: -> { ihss.hours_by_client },
      ihss_month_usage: -> { ihss.month_usage },
      ihss_assignment_mode: -> { Setting.ihss_assignment_mode },
    }
  end

  # @route GET /payroll/periods/:slug/clients/:client_slug (client_period)
  def client
    authorize pay_period, :show?
    pay_period.sync_shifts! unless pay_period.finalized? || inertia_partial_data_request?

    context = period_context
    render inertia: "PayPeriods/Client", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { pay_period.period_dates_iso },
      finalized: -> { pay_period.finalized? },
      can_facilitator_approve: -> { !pay_period.finalized? && policy(pay_period).facilitator_approve? },
      can_view_employees: -> { policy(pay_period).director_access? },
      period_client: -> { client_review_client.render(:persisted) },
      period_employees: -> { client_review_employees_payload },
      shifts: -> { client_review_shifts.map { |row| row.render(:review) } },
      shift_exception_reasons: -> {
        Payroll::ShiftExceptions.call(client_review_shifts)[:reasons_by_shift_id]
      },
      shift_ot_hours: -> { client_review_shift_maps[:ot] },
      shift_double_time_hours: -> { client_review_shift_maps[:double_time] },
      employee_client_hours: -> { context.client_hours_for(client_review_client.id) },
      ihss_hours_used: -> { client_review_ihss[:hours_by_client][client_review_client.id.to_s] || 0.0 },
      ihss_month_usage: -> { client_review_ihss[:month_usage] },
      ihss_applied_hours_by_occurrence: -> { context.applied_by_occurrence },
      ihss_assignment_mode: -> { Setting.ihss_assignment_mode },
      can_edit_ihss: -> { !pay_period.finalized? && policy(pay_period).director_access? },
    }
  end

  # @route GET /payroll/periods/:slug/ihss (ihss_period)
  def ihss
    authorize pay_period, :update?

    if Setting.ihss_assignment_mode != Setting::IHSS_ASSIGNMENT_MODES[:period]
      redirect_to period_path(pay_period), alert: t("pay_periods.ihss_period_mode_required")
      return
    end

    board = Payroll::IhssPeriodAssignmentBoard.call(period: pay_period)
    context = period_context
    summary = context.live_summary
    eligibility = context.eligibility

    render inertia: "PayPeriods/Ihss", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { pay_period.period_dates_iso },
      run_status: -> { pay_period.run_status },
      finalized: -> { pay_period.finalized? },
      can_calculate: -> { eligibility[:can_calculate] },
      can_finalize: -> { eligibility[:can_finalize] },
      can_export: -> { eligibility[:can_export] },
      finalize_blocked_reason: -> { eligibility[:finalize_blocked_reason] },
      calculation_invalidated: -> { pay_period.calculation_invalidated? },
      summary: -> {
        summary.slice(:total_count, :approved_count, :pending_count, :flagged_count)
      },
      client_summaries: -> { board[:client_summaries] },
      month_usage: -> { board[:month_usage] },
      months: -> { board[:months] },
    }
  end

  # @route GET /payroll/periods/:slug/ihss/clients/:client_slug (ihss_client_period)
  def ihss_client
    authorize pay_period, :update?

    if Setting.ihss_assignment_mode != Setting::IHSS_ASSIGNMENT_MODES[:period]
      redirect_to period_path(pay_period), alert: t("pay_periods.ihss_period_mode_required")
      return
    end

    client = ihss_assignment_client
    board = Payroll::IhssPeriodAssignmentBoard.call(period: pay_period, client_id: client.id)
    client_id = client.id.to_s
    rows = board[:assignment_rows]
    if rows.empty?
      redirect_to ihss_period_path(pay_period), alert: t("pay_periods.ihss_client_missing")
      return
    end

    render inertia: "PayPeriods/IhssClient", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { pay_period.period_dates_iso },
      finalized: -> { pay_period.finalized? },
      period_client: -> {
        {
          id: client_id,
          slug: client.slug,
          name: client.full_name.presence || client.name || "-",
          authorized_hours: client.ihss_authorized_hours&.to_f,
        }
      },
      assignment_rows: -> { rows },
      month_usage: -> { board[:month_usage] },
      period_hours_by_client: -> { board[:period_hours_by_client] },
      months: -> { board[:months] },
      weeks_factor: -> { board[:weeks_factor] },
      period_weeks: -> { board[:period_weeks] },
      bucket_mode: -> { board[:bucket_mode] },
      remaining_authorized: -> { board[:remaining_authorized] },
      max_hours: -> { board[:max_hours] },
      used_outside_period: -> { board[:used_outside_period] },
    }
  end

  # @route POST /payroll/periods/:slug/ihss/clients/:client_slug/preview (ihss_client_preview_period)
  def preview_ihss_weekly
    authorize pay_period, :update?

    if Setting.ihss_assignment_mode != Setting::IHSS_ASSIGNMENT_MODES[:period]
      render json: { hours: {} }, status: :unprocessable_content
      return
    end

    client = ihss_assignment_client
    hours = Payroll::IhssPeriodAssignmentBoard.apply_weekly(
      period: pay_period,
      client_id: client.id,
      weekly_hours: params[:weekly_hours],
      weeks: params[:weeks],
    )
    render json: { hours: hours }
  end

  # @route PUT /payroll/periods/:slug/ihss/clients/:client_slug (ihss_client_period)
  # @route PATCH /payroll/periods/:slug/ihss/clients/:client_slug (ihss_client_period)
  def update_ihss
    authorize pay_period, :update?
    client = ihss_assignment_client

    if pay_period.finalized?
      redirect_to ihss_client_period_path(pay_period, client), alert: t("pay_periods.finalized_locked")
      return
    end

    if Setting.ihss_assignment_mode != Setting::IHSS_ASSIGNMENT_MODES[:period]
      redirect_to period_path(pay_period), alert: t("pay_periods.ihss_period_mode_required")
      return
    end

    rows = params.permit(assignments: [:employee_id, :client_id, :hours]).fetch(:assignments, [])
    Payroll::ReplaceIhssPeriodAssignments.call(
      period: pay_period,
      rows: rows,
      client_id: client.id,
    )
    redirect_to ihss_client_period_path(pay_period, client), notice: t("pay_periods.ihss_assignments_updated")
  rescue Payroll::ReplaceIhssPeriodAssignments::AuthorizationExceeded => e
    redirect_to ihss_client_period_path(pay_period, client), alert: t(
      "pay_periods.ihss_authorization_exceeded",
      authorized: e.authorized_hours,
      assigned: e.assigned_hours,
      remaining: e.remaining_hours,
      client: e.client_name,
      month: e.month,
    )
  rescue Payroll::ReplaceIhssPeriodAssignments::WorkedHoursExceeded => e
    redirect_to ihss_client_period_path(pay_period, client), alert: t(
      "pay_periods.ihss_worked_hours_exceeded",
      assigned: e.assigned_hours,
      worked: e.worked_hours,
      employee: e.employee_name,
      client: e.client_name,
    )
  end

  # @route GET /payroll/periods/:slug/close (close_period)
  def close
    authorize pay_period, :close?

    if pay_period.finalized?
      redirect_to period_path(pay_period), alert: t("pay_periods.already_finalized")
      return
    end

    pay_period.sync_shifts! unless pay_period.finalized?
    context = period_context
    summary = context.display_summary
    eligibility = context.eligibility

    render inertia: "PayPeriods/Close", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { pay_period.period_dates_iso },
      can_finalize: -> { eligibility[:can_finalize] },
      finalize_blocked_reason: -> { eligibility[:finalize_blocked_reason] },
      readiness_checklist: -> { eligibility[:readiness_checklist] },
      summary: -> {
        summary.slice(
          :total_count,
          :approved_count,
          :pending_count,
          :flagged_count,
          :facilitator_pending_shift_count,
          :total_hours,
          :regular_hours,
          :ot_hours,
          :double_time_hours,
          :overtime_hours,
          :company_hours,
          :ihss_hours,
        )
      },
    }
  end

  # @route POST /payroll/periods/:slug/finalize (finalize_period)
  def finalize
    authorize pay_period, :finalize?

    if pay_period.finalized?
      redirect_to period_path(pay_period), alert: t("pay_periods.already_finalized")
      return
    end

    if Date.current <= pay_period.ends_at.to_date
      redirect_to close_period_path(pay_period), alert: t("pay_periods.finalize_before_period_end")
      return
    end

    period_context.display_summary
    eligibility = period_context.eligibility
    unless eligibility[:can_finalize]
      redirect_to close_period_path(pay_period), alert: t("pay_periods.finalize_blocked")
      return
    end

    pay_period.calculate!(current_user)
    pay_period.finalize!(current_user)
    redirect_to period_path(pay_period), notice: t("pay_periods.finalized")
  end

  # @route GET /payroll/periods/:slug/export (export_period)
  def export
    authorize pay_period, :export?

    unless pay_period.finalized?
      redirect_to period_path(pay_period), alert: t("pay_periods.export_requires_finalized")
      return
    end

    csv = Payroll::HoursExport.call(pay_period, user: current_user)
    pay_period.record_export!(current_user)

    filename = "payroll-hours-#{pay_period.starts_at.to_date.iso8601}-#{pay_period.ends_at.to_date.iso8601}.csv"
    send_data csv, filename: filename, type: "text/csv; charset=utf-8", disposition: "attachment"
  end

  # @route POST /payroll/periods/:slug/adjustments (adjustments_period)
  def create_adjustment
    authorize pay_period, :create_adjustment?

    unless pay_period.finalized?
      redirect_to period_path(pay_period), alert: t("pay_periods.adjustments_require_finalized")
      return
    end

    timesheet = pay_period.timesheets.find_by(id: params[:timesheet_id])
    employee = timesheet&.employee || Employee.find_by(id: params[:employee_id])
    reason = params.require(:reason)
    change_set = params.permit(change_set: {}).fetch(:change_set, {}).to_h

    if change_set.blank?
      redirect_to period_path(pay_period), alert: t("pay_periods.adjustment_change_set_required")
      return
    end

    pay_period.record_adjustment!(
      user: current_user,
      reason: reason,
      change_set: change_set,
      timesheet: timesheet,
      employee: employee,
    ) do
      Payroll::ApplyAdjustment.call(timesheet, change_set) if timesheet
    end

    redirect_to period_path(pay_period), notice: t("pay_periods.adjustment_recorded")
  rescue ActiveRecord::RecordInvalid => e
    redirect_to period_path(pay_period), alert: e.record.errors.full_messages.to_sentence.presence || t("pay_periods.adjustment_failed")
  end

  private

  def client_review_client
    @client_review_client ||= Payroll::ClientScopeForUser
      .call(user: current_user, period: pay_period)
      .find_by!(slug: params.expect(:client_slug))
  end

  def ihss_assignment_client
    @ihss_assignment_client ||= Client.find_by!(slug: params.expect(:client_slug))
  end

  def client_review_shifts
    @client_review_shifts ||= begin
      client_id = client_review_client.id
      shifts_list = period_context.occurrences.select { |occurrence|
        Array(occurrence.calendar_event&.clients).any? { |client| client.id == client_id }
      }
      base_shifts = period_context.assigned_shifts.select { |shift|
        Array(shift.calendar_event&.clients).any? { |client| client.id == client_id }
      }
      Payroll::ReviewPayload.attach_last_editors(shifts_list, shifts: base_shifts)
    end
  end

  def client_review_employees_payload
    employee_ids = client_review_shifts.map(&:employee_id).compact.uniq
    Employee.where(id: employee_ids).includes(:person).map { |employee|
      {
        id: employee.id.to_s,
        name: employee.full_name.presence || employee.name || "-",
        slug: employee.slug,
      }
    }.sort_by { |row| row[:name].to_s.downcase }
  end

  def client_review_shift_maps
    @client_review_shift_maps ||= period_context.shift_maps(
      employee_ids: client_review_shifts.map(&:employee_id).compact.uniq,
    )
  end

  def client_review_ihss
    @client_review_ihss ||= Payroll::ReviewPayload.ihss_for_clients(period_context, [client_review_client])
  end

  def period_context
    @period_context ||= Payroll::PeriodContext.for(pay_period)
  end
end
