class Shifts::LastEditorSerializer < BaseSerializer
  attributes(
    id: { type: :string },
    name: { type: :string },
    initials: { type: :string },
    edited_at: { type: :string },
  )
end
