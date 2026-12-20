class Mar::Counts::PersistedSerializer < Mar::CountSerializer
  include Persisted

  has_one :counted_by, serializer: Employees::MemberSerializer
  has_one :witness, serializer: Employees::MemberSerializer
  has_many :lines, serializer: Mar::CountLines::PersistedSerializer
end
