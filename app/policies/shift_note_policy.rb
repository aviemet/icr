class ShiftNotePolicy < ApplicationPolicy
  def show?
    return true if admin?
    return true if client_attached_to_note?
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
    return false if record.status_in_database == "submitted"
    return false if record.persisted? && record.client_id.nil? && shift_client_ids.any?

    assigned_employee?
  end

  private

  def shift
    record.shift
  end

  def assigned_employee?
    current_employee.present? && shift&.employee_id.present? && shift.employee_id == current_employee.id
  end

  def shift_client_ids
    shift&.note_client_ids || []
  end

  def client_attached_to_note?
    client = user&.person&.client
    return false unless client && shift_client_ids.include?(client.id)

    record.client_id.nil? || record.client_id == client.id
  end

  def timesheet_record
    shift&.timesheet || Timesheet.new(employee: shift&.employee, employee_id: shift&.employee_id)
  end
end
