class Clients::OnShift
  def self.call(client, at: Time.current)
    new(client).shifts_at(at)
  end

  def self.for_employee(employee, client:, at: Time.current)
    call(client, at:).where(employee_id: employee.id)
  end

  def self.clients_for_employee(employee, at: Time.current)
    shifts = Shift.assigned
      .where(employee_id: employee.id)
      .joins(:calendar_event)
      .merge(covering(at))
    event_ids = shifts.select(:calendar_event_id)

    direct_ids = EventParticipant.where(calendar_event_id: event_ids, participant_type: "Client").select(:participant_id)
    household_ids = EventParticipant.where(calendar_event_id: event_ids, participant_type: "Household").select(:participant_id)
    member_ids = HouseholdsClient.current.where(household_id: household_ids).select(:client_id)

    Client.where(id: direct_ids).or(Client.where(id: member_ids))
  end

  def self.covering(at)
    Calendar::Event.where("calendar_events.starts_at <= :at AND calendar_events.ends_at > :at", at:)
  end

  def initialize(client)
    @client = client
  end

  def shifts_at(at)
    Shift.assigned
      .joins(:calendar_event)
      .merge(self.class.covering(at))
      .where(calendar_event_id: client_event_ids)
  end

  private

  attr_reader :client

  def client_event_ids
    household_ids = HouseholdsClient.current.where(client_id: client.id).select(:household_id)
    direct = EventParticipant.where(participant_type: "Client", participant_id: client.id).select(:calendar_event_id)
    shared = EventParticipant.where(participant_type: "Household", participant_id: household_ids).select(:calendar_event_id)

    Calendar::Event.where(id: direct).or(Calendar::Event.where(id: shared)).select(:id)
  end
end
