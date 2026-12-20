class Mar::Doses::BoardSerializer < Mar::DoseSerializer
  include Persisted

  has_many :administrations, serializer: Mar::Administrations::PersistedSerializer
end
