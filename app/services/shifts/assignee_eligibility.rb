class Shifts::AssigneeEligibility
  def self.error_key(shift)
    new(shift).error_key
  end

  def initialize(shift)
    @shift = shift
  end

  def error_key
    return "shifts.errors.one_assignee" if employee_id.present? && support_contact_id.present?
    return nil if employee_id.blank? && support_contact_id.blank?
    return nil unless assignee_changed?

    if support_contact_id.present?
      return "shifts.errors.support_contact_not_on_client" unless support_contact_on_client?

      return nil
    end

    return nil if clients.empty?
    return nil if Employees::DirectorRoster.current?(shift.employee)
    return nil if employee_covers_client?

    "shifts.errors.assignee_not_allowed"
  end

  private

  attr_reader :shift

  def employee_id
    shift.employee_id.presence
  end

  def support_contact_id
    shift.support_contact_id.presence
  end

  def assignee_changed?
    shift.new_record? || shift.employee_id_changed? || shift.support_contact_id_changed?
  end

  def clients
    event = shift.calendar_event
    return [] if event.blank?

    event.event_participants.select { |row| row.participant_type == "Client" }.filter_map { |row|
      row.participant if row.participant.is_a?(Client)
    }
  end

  def support_contact_on_client?
    Client::SupportContact.exists?(id: support_contact_id, client_id: clients.map(&:id))
  end

  def employee_covers_client?
    clients.any? { |client|
      ClientsAttendant.current.exists?(client_id: client.id, attendant_id: employee_id) ||
        ClientsManager.current.exists?(client_id: client.id, manager_id: employee_id)
    }
  end
end
