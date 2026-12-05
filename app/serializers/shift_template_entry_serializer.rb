class ShiftTemplateEntrySerializer < ApplicationSerializer
  object_as :shift_template_entry

  attributes(
    :day_of_week,
    :starts_at,
    :ends_at,
    :employee_id,
    :service_type_id,
    :shift_template_id,
  )

  belongs_to :employee, serializer: Employees::PersistedSerializer, optional: true
  belongs_to :service_type, serializer: ServiceTypeSerializer
end
