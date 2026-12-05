class ShiftTemplates::EditSerializer < ShiftTemplates::PersistedSerializer
  has_many :shift_template_entries, serializer: ShiftTemplateEntrySerializer
end
