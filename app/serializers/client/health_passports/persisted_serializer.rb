class Client::HealthPassports::PersistedSerializer < Client::HealthPassportSerializer
  include Persisted

  has_many :adl_entries, serializer: Client::HealthPassportAdls::PersistedSerializer do
    @object.adl_entries.sort_by { |entry| Client::HealthPassportAdl::ACTIVITIES.index(entry.activity) || 0 }
  end
end
