class ShiftTemplates::FormDataSerializer < ShiftTemplateSerializer
  has_many :shift_template_entries, serializer: ShiftTemplateEntrySerializer
end
