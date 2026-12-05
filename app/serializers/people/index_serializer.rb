class People::IndexSerializer < People::PersistedSerializer
  belongs_to :user, serializer: Users::PersistedSerializer
  belongs_to :client, serializer: Clients::PersistedSerializer
  belongs_to :employee, serializer: Employees::PersistedSerializer

  attribute :administrator, type: :boolean do
    person.user.present? && person.user.has_role?(:admin)
  end
end
