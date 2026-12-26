class ClockEntryPolicy < ApplicationPolicy
  def index?
    user.present? && (admin? || employee_user? || supervisor?)
  end

  def show?
    return true if admin?
    return true if own_entry?

    supervisor_for_entry?
  end

  def create?
    return false if user.blank?

    admin? || employee_user?
  end

  def clock_out?
    return true if admin?

    own_entry?
  end

  def update_note?
    return true if admin?

    own_entry?
  end

  def report_missed?
    own_entry?
  end

  def review?
    return false if user.blank?

    admin? || supervisor?
  end

  def reconcile?
    return true if admin?
    return false if own_entry?

    supervisor_for_entry?
  end

  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if admin? || job_title_allows?(:index, Timesheet)
      return scope.none if employee.blank?

      scope.where(employee_id: employee.id).or(scope.where(shift_id: managed_shift_ids))
    end

    private

    def managed_shift_ids
      Shift
        .joins(calendar_event: :event_participants)
        .where(event_participants: {
          participant_type: "Client",
          participant_id: ClientsManager.current.where(manager_id: employee.id).select(:client_id),
        })
        .select(:id)
    end
  end

  # Entries the user may reconcile, the same set as reconcile?.
  class ReviewScope < Scope
    def resolve
      return super if admin? || employee.blank?

      super.where.not(employee_id: employee.id)
    end
  end

  # Shifts a reviewer may enter missed times for, the same people as ReviewScope.
  class MissingShiftScope < Scope
    def resolve
      return scope.all if admin?
      return scope.none if employee.blank?

      visible = job_title_allows?(:index, Timesheet) ? scope.all : scope.where(id: managed_shift_ids)
      visible.where.not(employee_id: employee.id)
    end
  end

  private

  def current_employee
    user&.person&.employee
  end

  def employee_user?
    current_employee.present?
  end

  def own_entry?
    employee_user? && record.employee_id == current_employee.id
  end

  def supervisor?
    return false unless employee_user?

    job_title_allows?(:index, Timesheet) || managed_clients.exists?
  end

  def supervisor_for_entry?
    return false unless employee_user?
    return true if job_title_allows?(:index, Timesheet)

    managed_clients.exists?(client_id: record.shift.calendar_event&.clients&.map(&:id))
  end

  def managed_clients
    ClientsManager.current.where(manager_id: current_employee.id)
  end
end
