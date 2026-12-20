class Mar::Recipients
  def self.on_shift(client, at: Time.current)
    users_for(Employee.where(id: Clients::OnShift.call(client, at:).select(:employee_id)))
  end

  def self.facilitators(client)
    users_for(Employee.where(id: client.clients_managers.current.select(:manager_id)))
  end

  def self.on_call(at: Time.current)
    employee = OnCall::CurrentAssignment.call(time: at)&.employee
    employee ? users_for(Employee.where(id: employee.id)) : []
  end

  def self.directors
    Notifications::Recipients.directors
  end

  def self.users_for(employees)
    User.joins(:person).where(people: { id: employees.select(:person_id) }).distinct.to_a
  end
end
