class Client::SupportContacts::FormDataSerializer < Client::SupportContactSerializer
  has_one :person, serializer: People::FormDataSerializer
end
