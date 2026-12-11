class Client::EmergencyPlans::PersistedSerializer < Client::EmergencyPlanSerializer
  include Persisted

  has_many :responses, serializer: Client::EmergencyPlanResponses::PersistedSerializer

  type :string, optional: true
  def agency_contact_name
    @object.agency_contact_employee&.name
  end
end
