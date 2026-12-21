class Client::SupportContacts::ShowSerializer < Client::SupportContacts::PersistedSerializer
  belongs_to :client, serializer: Clients::OptionsSerializer
  has_many :documents, serializer: DocumentSerializer
end
