class Mar::Administrations::PersistedSerializer < Mar::AdministrationSerializer
  include Persisted

  has_one :administered_by, serializer: Employees::MemberSerializer
  has_one :witness, serializer: Employees::MemberSerializer, optional: true
end
