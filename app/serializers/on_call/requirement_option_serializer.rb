class OnCall::RequirementOptionSerializer < BaseSerializer
  attributes(
    id: { type: :string },
    name: { type: :string },
  )
end
