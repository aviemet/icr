class ShiftTemplates::IndexSerializer < ShiftTemplates::PersistedSerializer
  type :number
  def entries_count
    @object.shift_template_entries.size
  end
end
