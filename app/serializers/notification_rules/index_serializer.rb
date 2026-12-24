class NotificationRules::IndexSerializer < NotificationRuleSerializer
  has_many :recipients, serializer: NotificationRuleRecipientSerializer

  attribute :group, type: :string do
    @object.entry.group
  end

  attribute :allowed_relationships, type: "string[]" do
    @object.entry.relationships
  end

  attribute :locked_bell, type: :boolean do
    @object.entry.locked_bell
  end
end
