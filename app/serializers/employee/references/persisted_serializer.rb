# frozen_string_literal: true

class Employee::References::PersistedSerializer < Employee::ReferenceSerializer
  include Persisted

  has_one :person, serializer: People::ShowSerializer
end
