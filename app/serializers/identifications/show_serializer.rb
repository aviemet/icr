class Identifications::ShowSerializer < IdentificationSerializer
  attributes(
    :id,
    :updated_at,
    :created_at,
  )

  has_many :documents, serializer: DocumentSerializer
end
