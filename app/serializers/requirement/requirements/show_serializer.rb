class Requirement::Requirements::ShowSerializer < Requirement::Requirements::PersistedSerializer
  type "string", optional: true
  def type_name
    @object.requirement_type&.name
  end

  type "string", optional: false
  delegate :scope_label, to: :@object

  has_many :requirement_items, serializer: Requirement::Items::PersistedSerializer

  include RequirementItemFields
end
