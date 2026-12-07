class ServiceTypes::IndexSerializer < ServiceTypeSerializer
  attribute :in_use, type: :boolean do
    @object.in_use?
  end
end
