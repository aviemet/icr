class ShiftNotePolicy < ApplicationPolicy
  def show?
    return true if admin?
    return true if client_attached_to_shift?
    return false unless current_employee
    return true if assigned_employee?
    return true if TimesheetPolicy.new(user, timesheet_record).show?

    ShiftPolicy.new(user, shift).facilitator_approve?
  end

  def create?
    update?
  end

  def update?
    return false unless shift&.service_type&.allows_shift_notes?
    return true if admin?

    assigned_employee?
  end

  private

  def shift
    record.shift
  end

  def assigned_employee?
    current_employee.present? && shift&.employee_id.present? && shift.employee_id == current_employee.id
  end

  def client_attached_to_shift?
    client = user&.person&.client
    return false unless client && shift&.calendar_event

    shift.calendar_event.clients.exists?(id: client.id)
  end

  def timesheet_record
    shift&.timesheet || Timesheet.new(employee: shift&.employee, employee_id: shift&.employee_id)
  end
end
