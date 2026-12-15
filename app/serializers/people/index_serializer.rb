class People::IndexSerializer < People::PersistedSerializer
  belongs_to :user, serializer: Users::OptionsSerializer, optional: true

  attribute :administrator, type: :boolean do
    user = @object.user
    user.present? && user.roles.any? { |role| role.name == "admin" && role.resource_id.nil? }
  end
end
