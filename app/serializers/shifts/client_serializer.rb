class Shifts::ClientSerializer < ShiftSerializer
  belongs_to :employee, serializer: Employees::PersistedSerializer, optional: true
  belongs_to :support_contact, serializer: Client::SupportContacts::PersistedSerializer, optional: true
end
