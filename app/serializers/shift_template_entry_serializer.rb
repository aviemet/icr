# == Schema Information
#
# Table name: shift_template_entries
#
#  id                :uuid             not null, primary key
#  day_of_week       :integer
#  ends_at           :time
#  starts_at         :time
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  employee_id       :uuid             not null
#  service_type_id   :uuid             not null
#  shift_template_id :uuid             not null
#
# Indexes
#
#  index_shift_template_entries_on_employee_id        (employee_id)
#  index_shift_template_entries_on_service_type_id    (service_type_id)
#  index_shift_template_entries_on_shift_template_id  (shift_template_id)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (service_type_id => service_types.id)
#  fk_rails_...  (shift_template_id => shift_templates.id)
#
class ShiftTemplateEntrySerializer < ApplicationSerializer
  object_as :shift_template_entry, model: "ShiftTemplateEntry"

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
  has_many :clients, serializer: Clients::PersistedSerializer

  type "string[]"
  def client_ids
    @object.clients.map(&:id)
  end
end
