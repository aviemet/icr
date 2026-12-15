class People::IndexSerializer < People::PersistedSerializer
  belongs_to :user, serializer: Users::PersistedSerializer
  belongs_to :client, serializer: Clients::PersistedSerializer
  belongs_to :employee, serializer: Employees::PersistedSerializer

  attribute :administrator, type: :boolean do
    user = @object.user
    user.present? && user.roles.any? { |role| role.name == "admin" && role.resource_id.nil? }
  end
end
