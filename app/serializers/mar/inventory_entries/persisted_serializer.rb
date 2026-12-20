class Mar::InventoryEntries::PersistedSerializer < Mar::InventoryEntrySerializer
  include Persisted

  has_one :performed_by, serializer: Employees::MemberSerializer
  has_one :witness, serializer: Employees::MemberSerializer, optional: true
end
