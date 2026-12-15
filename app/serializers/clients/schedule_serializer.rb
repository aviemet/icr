class Clients::ScheduleSerializer < Clients::PersistedSerializer
  has_one :household, serializer: Households::PersistedSerializer, optional: true
  has_one :current_manager, serializer: Employees::PersistedSerializer

  has_many :clients_attendants, serializer: ClientsAttendants::PersistedSerializer
  has_many :support_contacts, serializer: Client::SupportContacts::PersistedSerializer
  has_many :visible_shift_templates, as: :shift_templates, serializer: ShiftTemplates::IndexSerializer
end
