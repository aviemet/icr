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

    director_access = employee_combined_access?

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

  # @route GET /payroll/periods/:slug (period)
  def show
    authorize pay_period
    unless employee_combined_access?
      redirect_to clients_period_path(pay_period)
      return
    end

    pay_period.sync_shifts! unless pay_period.finalized?

    employee_ids = employees.pluck(:id)
    summary_service = Payroll::PeriodSummary.new(pay_period, employee_ids: employee_ids)
    live_summary = summary_service.call
    display_summary = if pay_period.calculated? || pay_period.finalized?
                        Payroll::PeriodSummary.current_summary(pay_period, employee_ids: employee_ids)
                      else
                        live_summary
                      end
    eligibility = Payroll::FinalizeEligibility.call(pay_period, summary: live_summary)
    paginated_employees = paginate(employees, :employees)
    queue = Payroll::EmployeeQueue.call(
      period: pay_period,
      employees: paginated_employees,
      total_count: employees.count,
      pagination: pagination_data(paginated_employees),
      exception_counts: live_summary[:exception_counts],
    )

    render inertia: "PayPeriods/Show", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { [pay_period.starts_at, pay_period.ends_at].map { |date| date.strftime("%FT%T%:z") } },
      payroll_due_date: -> { display_summary[:payroll_due_date] },
      approval_window_open: -> { display_summary[:approval_window_open] },
      run_status: -> { pay_period.run_status },
      finalized: -> { pay_period.finalized? },
      can_approve: -> { eligibility[:can_approve] && employee_combined_access? },
      can_finalize: -> { eligibility[:can_finalize] },
      can_calculate: -> { eligibility[:can_calculate] && employee_combined_access? },
      finalize_blocked_reason: -> { eligibility[:finalize_blocked_reason] },
      can_export: -> { eligibility[:can_export] },
      can_view_clients: -> { true },
      can_view_ihss: -> { employee_combined_access? && Setting.ihss_assignment_mode == Setting::IHSS_ASSIGNMENT_MODES[:period] },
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
    summary_service = Payroll::PeriodSummary.new(pay_period, employee_ids: pay_period.employee_ids)
    summary = summary_service.call
    queue = Payroll::ClientPeriodQueue.call(period: pay_period, client_ids: client_ids)
    ihss = Payroll::ClientPeriodIhssHours.with_month_usage(pay_period: pay_period, client_ids: client_ids)

    eligibility = Payroll::FinalizeEligibility.call(pay_period, summary: summary)
    director_access = employee_combined_access?

    render inertia: "PayPeriods/Clients", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { [pay_period.starts_at, pay_period.ends_at].map { |date| date.strftime("%FT%T%:z") } },
      payroll_due_date: -> { summary[:payroll_due_date] },
      run_status: -> { pay_period.run_status },
      finalized: -> { pay_period.finalized? },
      can_facilitator_approve: -> { !pay_period.finalized? && facilitator_approve_access? },
      can_view_employees: -> { director_access },
      can_view_ihss: -> { director_access && Setting.ihss_assignment_mode == Setting::IHSS_ASSIGNMENT_MODES[:period] },
      can_calculate: -> { eligibility[:can_calculate] && director_access },
      can_finalize: -> { eligibility[:can_finalize] && director_access },
      can_export: -> { eligibility[:can_export] && director_access },
      finalize_blocked_reason: -> { eligibility[:finalize_blocked_reason] },
      calculation_invalidated: -> { pay_period.calculation_invalidated? },
      summary: -> { summary_service.show_counts },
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

    render inertia: "PayPeriods/Client", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { [pay_period.starts_at, pay_period.ends_at].map { |date| date.strftime("%FT%T%:z") } },
      finalized: -> { pay_period.finalized? },
      can_facilitator_approve: -> { !pay_period.finalized? && facilitator_approve_access? },
      can_view_employees: -> { employee_combined_access? },
      period_client: -> { client_review_client.render(:persisted) },
      period_employees: -> { client_review_employees_payload },
      shifts: -> { client_review_shifts.map { |row| row.render(:review) } },
      shift_exception_reasons: -> {
        Payroll::ShiftExceptions.call(client_review_shifts)[:reasons_by_shift_id]
      },
      shift_ot_hours: -> { client_review_shift_maps[:ot] },
      shift_double_time_hours: -> { client_review_shift_maps[:double_time] },
      ihss_hours_used: -> { client_review_ihss[:hours_by_client][client_review_client.id.to_s] || 0.0 },
      ihss_month_usage: -> { client_review_ihss[:month_usage] },
      ihss_applied_hours_by_occurrence: -> { client_review_ihss_applied },
      ihss_assignment_mode: -> { Setting.ihss_assignment_mode },
      can_edit_ihss: -> { !pay_period.finalized? && employee_combined_access? },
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
    summary = Payroll::PeriodSummary.call(pay_period)
    eligibility = Payroll::FinalizeEligibility.call(pay_period, summary: summary)

    render inertia: "PayPeriods/Ihss", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { [pay_period.starts_at, pay_period.ends_at].map { |date| date.strftime("%FT%T%:z") } },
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
    board = Payroll::IhssPeriodAssignmentBoard.call(period: pay_period)
    client_id = client.id.to_s
    rows = board[:assignment_rows].select { |row| row[:client_id] == client_id }
    if rows.empty?
      redirect_to ihss_period_path(pay_period), alert: t("pay_periods.ihss_client_missing")
      return
    end

    render inertia: "PayPeriods/IhssClient", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { [pay_period.starts_at, pay_period.ends_at].map { |date| date.strftime("%FT%T%:z") } },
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
    }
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

  # @route GET /payroll/periods/:slug/freeze (freeze_period)
  def freeze
    authorize pay_period, :close?
    redirect_to close_period_path(pay_period)
  end

  # @route GET /payroll/periods/:slug/close (close_period)
  def close
    authorize pay_period, :close?

    if pay_period.finalized?
      redirect_to period_path(pay_period), alert: t("pay_periods.already_finalized")
      return
    end

    pay_period.sync_shifts! unless pay_period.finalized?
    summary = Payroll::PeriodSummary.call(pay_period)
    eligibility = Payroll::FinalizeEligibility.call(pay_period, summary: summary)

    render inertia: "PayPeriods/Close", props: {
      pay_period: -> { pay_period.render },
      period_dates: -> { [pay_period.starts_at, pay_period.ends_at].map { |date| date.strftime("%FT%T%:z") } },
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

  # @route POST /payroll/periods/:slug/calculate (calculate_period)
  def calculate
    authorize pay_period, :calculate?
    redirect_to close_period_path(pay_period)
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

    summary = Payroll::PeriodSummary.call(pay_period)
    eligibility = Payroll::FinalizeEligibility.call(pay_period, summary: summary)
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

    csv = Payroll::HoursExport.call(pay_period)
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
      shifts_list = Payroll::ClientPeriodQueue.shifts_for_client(
        period: pay_period,
        client_id: client_review_client.id,
      )
      last_editors = Payroll::ShiftLastEditors.call(shifts_list)
      shifts_list.each do |shift|
        shift.instance_variable_set(:@_last_editor, last_editors[shift.calendar_event_id.to_s])
      end
      shifts_list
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
    @client_review_shift_maps ||= begin
      employee_ids = client_review_shifts.map(&:employee_id).compact.uniq
      hours_by_employee = Payroll::EmployeePeriodHours.call(pay_period, employee_ids)
      ot = {}
      double_time = {}
      hours_by_employee.each_value do |hours_data|
        ot.merge!(hours_data[:shift_ot_hours] || {})
        double_time.merge!(hours_data[:shift_double_time_hours] || {})
      end
      {
        ot: ot.transform_keys(&:to_s),
        double_time: double_time.transform_keys(&:to_s),
      }
    end
  end

  def client_review_ihss
    @client_review_ihss ||= begin
      result = Payroll::ClientPeriodIhssHours.with_month_usage(
        pay_period: pay_period,
        client_ids: [client_review_client.id],
      )
      { hours_by_client: result.hours_by_client, month_usage: result.month_usage }
    end
  end

  def client_review_ihss_applied
    window = Payroll::Hours::PeriodWindow.for(pay_period)
    ledger = Payroll::IhssLedger.call(
      client_ids: [client_review_client.id],
      range_start: window.starts_at,
      range_end: window.ends_at,
    )
    ledger.allocations.each_with_object({}) do |(interval_id, allocations), hash|
      hours = allocations.sum { |allocation| allocation.hours_within(window.starts_at, window.ends_at) }
      hash[interval_id] = hours.round(2) if hours.positive?
    end
  end

  def employee_combined_access?
    return true if current_user.has_role?(:admin)

    policy(pay_period).update?
  end

  def facilitator_approve_access?
    return true if current_user.has_role?(:admin)

    employee = current_user.person&.employee
    return false if employee.blank?

    job_title = employee.job_title
    return false if job_title.blank?
    return false unless job_title.has_role?(:update, Timesheet)
    return false if job_title.has_role?(:index, Timesheet)

    true
  end
end
