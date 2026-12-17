# frozen_string_literal: true

class Employee::EmergencyContacts::PersistedSerializer < Employee::EmergencyContactSerializer
  include Persisted

  has_one :person, serializer: People::ShowSerializer
end
