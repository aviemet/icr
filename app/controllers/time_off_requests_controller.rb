# frozen_string_literal: true

class TimeOffRequestsController < ApplicationController
  expose :time_off_request, model: TimeOff::Request, scope: -> { policy_scope(TimeOff::Request) }

  strong_params :time_off_request, permit: [
    :employee_id,
    :kind,
    :starts_at,
    :ends_at,
    :hours_per_day,
    :review_note,
  ]

  # @route GET /time_off (time_off_requests)
  def index
    authorize TimeOff::Request

    current = current_employee
    my_requests = if current
                    policy_scope(TimeOff::Request)
                      .where(employee_id: current.id)
                      .includes_index
                      .order(created_at: :desc)
                      .limit(10)
                  else
                    TimeOff::Request.none
                  end
    show_team = show_team_panel?(current)
    team_requests = if show_team
                      team_upcoming_relation(current).includes_index.order(created_at: :desc).limit(10)
                    else
                      TimeOff::Request.none
                    end

    render inertia: "TimeOff/Index", props: {
      my_requests: -> { my_requests.render(:index) },
      team_requests: -> { team_requests.render(:index) },
      current_employee_id: -> { current&.id&.to_s },
      can_approve: -> { policy(TimeOff::Request).approve? },
      can_create: -> { policy(TimeOff::Request).create? },
      can_record_leave: -> { can_record_leave?(current) },
      show_team_panel: -> { show_team },
    }
  end

  # @route GET /time_off/:id (time_off_request)
  def show
    authorize time_off_request, :show?
    time_off_request_with_employee = TimeOff::Request.includes_index.find(time_off_request.id)

    render inertia: "TimeOff/Show", props: {
      time_off_request: -> { time_off_request_with_employee.render(:index) },
      can_approve: -> { policy(time_off_request).approve? },
    }
  end

  # @route GET /time_off/new (new_time_off_request)
  def new
    authorize TimeOff::Request, :create?

    current = current_employee
    raise Pundit::NotAuthorizedError if current.blank?

    record_leave = ActiveModel::Type::Boolean.new.cast(params[:record_leave])
    raise Pundit::NotAuthorizedError if record_leave && !can_record_leave?(current)

    render inertia: "TimeOff/New", props: {
      record_leave: -> { record_leave },
      managed_employees: -> { managed_employees_for(current).render(:member) },
      can_create_for_others: -> { can_record_leave?(current) },
      current_employee_id: -> { current.id.to_s },
      selected_employee_id: -> { selected_employee_id_for(current, record_leave) },
    }
  end

  # @route POST /time_off (time_off_requests)
  def create
    authorize TimeOff::Request

    actor = current_employee
    raise Pundit::NotAuthorizedError if actor.blank?

    employee = resolve_employee_for_create(actor)
    unless TimeOff::RequestPolicy.new(current_user, TimeOff::Request).create_for_employee?(employee)
      raise Pundit::NotAuthorizedError
    end

    begin
      TimeOff::SubmitRequest.call(
        employee: employee,
        kind: time_off_request_params[:kind],
        starts_at: time_off_request_params[:starts_at],
        ends_at: time_off_request_params[:ends_at],
        hours_per_day: time_off_request_params[:hours_per_day],
        recorded_by: current_user,
        actor_employee: actor,
      )
      notice_key = employee.id == actor.id ? "time_off_requests.created" : "time_off_requests.recorded"
      redirect_to time_off_requests_path, notice: t(notice_key)
    rescue TimeOff::SubmitRequest::Error => e
      redirect_to new_time_off_request_path(record_leave: employee.id != actor.id || nil), alert: e.message
    end
  end

  # @route GET /time_off/pending (pending_time_off_requests)
  def pending
    authorize TimeOff::Request, :index?

    current = current_employee
    raise Pundit::NotAuthorizedError unless show_team_panel?(current)

    team_requests = team_upcoming_relation(current).includes_index.order(created_at: :desc).limit(100)

    render inertia: "TimeOff/Pending", props: {
      team_requests: -> { team_requests.render(:index) },
      can_approve: -> { policy(TimeOff::Request).approve? },
    }
  end

  # @route GET /time_off/history (history_time_off_requests)
  def history
    authorize TimeOff::Request, :index?

    current = current_employee
    history_scope = if current
                      policy_scope(TimeOff::Request)
                        .where(employee_id: current.id)
                        .includes_index
                        .order(created_at: :desc)
                        .limit(100)
                    else
                      TimeOff::Request.none
                    end

    render inertia: "TimeOff/History", props: {
      requests: -> { history_scope.render(:index) },
      current_employee_id: -> { current&.id&.to_s },
    }
  end

  # @route GET /time_off/:id/conflicts (conflicts_time_off_request)
  def conflicts
    authorize time_off_request, :approve?

    rows = TimeOff::ConflictShifts.call(time_off_request)
    render json: {
      conflicts: rows.map { |row| conflict_payload(row) },
    }
  end

  # @route POST /time_off/:id/approve (approve_time_off_request)
  def approve
    authorize time_off_request, :approve?

    begin
      TimeOff::ApproveRequest.call(
        request: time_off_request,
        review_note: params.dig(:time_off_request, :review_note),
      )
      redirect_to pending_time_off_requests_path, notice: t("time_off_requests.approved")
    rescue TimeOff::ApproveRequest::ConflictError => e
      redirect_to time_off_request_path(time_off_request), alert: e.message
    rescue TimeOff::ApproveRequest::Error => e
      redirect_to time_off_request_path(time_off_request), alert: e.message
    end
  end

  # @route POST /time_off/:id/deny (deny_time_off_request)
  def deny
    authorize time_off_request, :deny?

    begin
      TimeOff::DenyRequest.call(
        request: time_off_request,
        review_note: params.dig(:time_off_request, :review_note),
      )
      redirect_to pending_time_off_requests_path, notice: t("time_off_requests.denied")
    rescue TimeOff::DenyRequest::Error => e
      redirect_to time_off_request_path(time_off_request), alert: e.message
    end
  end

  # @route POST /time_off/:id/cancel (cancel_time_off_request)
  def cancel
    authorize time_off_request, :cancel?

    begin
      TimeOff::CancelRequest.call(request: time_off_request)
      redirect_to time_off_requests_path, notice: t("time_off_requests.canceled")
    rescue TimeOff::CancelRequest::Error => e
      redirect_to time_off_requests_path, alert: e.message
    end
  end

  private

  def current_employee
    current_user.person&.employee
  end

  def show_team_panel?(current)
    return true if policy(TimeOff::Request).org_wide_queue?
    return false unless current

    current.managed_employees_managers.current.exists?
  end

  def team_upcoming_relation(current)
    scope = policy_scope(TimeOff::Request)
      .where(status: [:pending, :approved])
      .where(ends_at: Time.zone.now.beginning_of_day..)

    if policy(TimeOff::Request).org_wide_queue?
      return scope if current.blank?

      scope.where.not(employee_id: current.id)
    else
      return TimeOff::Request.none if current.blank?

      managed_ids = current.managed_employees_managers.current.select(:employee_id)
      scope.where(employee_id: managed_ids)
    end
  end

  def can_record_leave?(current)
    return false unless current
    return false unless policy(TimeOff::Request).create?

    managed_employees_for(current).exists?
  end

  def managed_employees_for(current)
    if policy(TimeOff::Request).org_wide_queue?
      Employee.actively_employed.includes(:person).order(:created_at)
    else
      Employee.where(id: current.managed_employees_managers.current.select(:employee_id))
        .includes(:person)
        .order(:created_at)
    end
  end

  def selected_employee_id_for(current, record_leave)
    return nil unless record_leave

    requested_id = params[:employee_id].presence
    return nil if requested_id.blank?
    return nil unless managed_employees_for(current).exists?(id: requested_id)

    requested_id
  end

  def resolve_employee_for_create(actor)
    if time_off_request_params[:employee_id].present?
      Employee.find(time_off_request_params[:employee_id])
    else
      actor
    end
  end

  def conflict_payload(row)
    {
      calendar_event_id: row.calendar_event_id,
      shift_id: row.shift_id,
      name: row.name,
      starts_at: row.starts_at,
      ends_at: row.ends_at,
      client_names: row.client_names,
      eligible_employees: row.eligible_employees.map { |employee|
        { id: employee.id, name: employee.name }
      },
    }
  end
end
