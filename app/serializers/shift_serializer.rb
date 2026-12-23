# == Schema Information
#
# Table name: shifts
#
#  id                      :uuid             not null, primary key
#  facilitator_approved_at :date
#  ihss                    :boolean          default(FALSE), not null
#  mileage                 :decimal(8, 2)
#  created_at              :datetime         not null
#  updated_at              :datetime         not null
#  calendar_event_id       :uuid             not null
#  employee_id             :uuid
#  service_type_id         :uuid             not null
#  support_contact_id      :uuid
#  timesheet_id            :uuid
#
# Indexes
#
#  index_shifts_on_calendar_event_id   (calendar_event_id) UNIQUE
#  index_shifts_on_employee_id         (employee_id)
#  index_shifts_on_service_type_id     (service_type_id)
#  index_shifts_on_support_contact_id  (support_contact_id)
#  index_shifts_on_timesheet_id        (timesheet_id)
#
# Foreign Keys
#
#  fk_rails_...  (calendar_event_id => calendar_events.id)
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (service_type_id => service_types.id)
#  fk_rails_...  (support_contact_id => client_support_contacts.id)
#  fk_rails_...  (timesheet_id => timesheets.id)
#
class ShiftSerializer < ApplicationSerializer
  object_as :shift, model: "Shift"

  attributes(
    :employee_id,
    :support_contact_id,
    :calendar_event_id,
    :service_type_id,
    :mileage,
  )

  attribute :shift_note_status, type: :string do
    @object.service_note_status
  end

  attribute :shift_notes_allowed, type: :boolean do
    @object.service_type&.allows_shift_notes? == true
  end

  attribute :shift_note_required_missing, type: :boolean do
    @object.service_note_required_missing?
  end

  attribute :shift_note_submitted_late, type: :boolean do
    @object.service_note_submitted_late?
  end

  belongs_to :service_type, serializer: ServiceTypeSerializer
end
