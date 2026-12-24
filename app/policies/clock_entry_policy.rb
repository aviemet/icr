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

  def review?
    return false if user.blank?

    admin? || supervisor?
  end

  def reconcile?
    return true if admin?

    supervisor_for_entry?
  end

  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if user&.has_role?(:admin)

      employee = user&.person&.employee
      return scope.none if employee.blank?

      managed_client_ids = ClientsManager.where(manager_id: employee.id).pluck(:client_id)
      if managed_client_ids.any?
        managed_shift_ids = Shift
          .joins(calendar_event: :event_participants)
          .where(event_participants: { participant_type: "Client", participant_id: managed_client_ids })
          .select(:id)

        scope.where(employee_id: employee.id).or(scope.where(shift_id: managed_shift_ids))
      else
        scope.where(employee_id: employee.id)
      end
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

    ClientsManager.exists?(manager_id: current_employee.id) || job_title_allows?(:index, Timesheet)
  end

  def supervisor_for_entry?
    return false unless employee_user?
    return true if job_title_allows?(:index, Timesheet)

    managed_client_ids = ClientsManager.where(manager_id: current_employee.id).pluck(:client_id)
    return false if managed_client_ids.empty?

    shift_client_ids = record.shift.calendar_event&.clients&.pluck(:id) || []
    managed_client_ids.intersect?(shift_client_ids)
  end
end
