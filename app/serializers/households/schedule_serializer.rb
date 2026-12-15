class Households::ScheduleSerializer < Households::PersistedSerializer
  has_many :current_memberships, serializer: HouseholdsClients::PersistedSerializer
  has_many :clients, serializer: Clients::ScheduleSerializer
  has_many :shift_templates, serializer: ShiftTemplates::IndexSerializer
end
