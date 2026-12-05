class ShiftTemplates::IndexSerializer < ShiftTemplates::PersistedSerializer
  has_many :shift_template_entries, serializer: ShiftTemplateEntrySerializer

  type :number
  def entries_count
    @object.shift_template_entries.size
  end
end
