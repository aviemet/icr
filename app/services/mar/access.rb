class Mar::Access
  def self.clients(user)
    new(user).clients
  end

  def initialize(user)
    @user = user
  end

  def clients
    return Client.none if user.nil?
    return Client.all if agency_wide?

    if employee
      Client.where(id: attended_client_ids).or(Client.where(id: managed_client_ids))
    elsif own_client
      Client.where(id: own_client.id)
    else
      Client.none
    end
  end

  def view?(client)
    return false if client.nil?
    return true if agency_wide?

    clients.exists?(id: client.id)
  end

  def record_for?(client)
    return false if employee.nil? || client.nil?
    return true if user.admin? || title_allows?(:index)

    attended_client_ids.exists?(client_id: client.id) || managed_client_ids.exists?(client_id: client.id)
  end

  def caseload_clients
    return Client.none if employee.nil?

    Client.where(id: managed_client_ids)
  end

  def agency_wide?
    return false if user.nil?

    user.admin? || title_allows?(:index)
  end

  def employee
    return @employee if defined?(@employee)

    @employee = user&.person&.employee
  end

  private

  attr_reader :user

  def own_client
    user.person&.client
  end

  def title_allows?(action)
    employee&.job_title&.has_role?(action, Mar::Administration) || false
  end

  def attended_client_ids
    ClientsAttendant.current.attendants.where(attendant_id: employee.id).select(:client_id)
  end

  def managed_client_ids
    ClientsManager.current.where(manager_id: employee.id).select(:client_id)
  end
end
