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
#  category_id             :uuid
#  employee_id             :uuid
#  service_type_id         :uuid             not null
#  support_contact_id      :uuid
#  support_contract_id     :bigint
#  timesheet_id            :uuid
#
# Indexes
#
#  index_shifts_on_calendar_event_id    (calendar_event_id) UNIQUE
#  index_shifts_on_category_id          (category_id)
#  index_shifts_on_employee_id          (employee_id)
#  index_shifts_on_service_type_id      (service_type_id)
#  index_shifts_on_support_contact_id   (support_contact_id)
#  index_shifts_on_support_contract_id  (support_contract_id)
#  index_shifts_on_timesheet_id         (timesheet_id)
#
# Foreign Keys
#
#  fk_rails_...  (calendar_event_id => calendar_events.id)
#  fk_rails_...  (category_id => categories.id)
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (service_type_id => service_types.id)
#  fk_rails_...  (support_contact_id => client_support_contacts.id)
#  fk_rails_...  (timesheet_id => timesheets.id)
#
FactoryBot.define do
  factory :shift do
    employee
    calendar_event { association :calendar_event }
    service_type {
      ServiceType.find_by(slug: "regular") ||
        create(:service_type, :system)
    }

    after(:build) do |shift|
      if shift.calendar_event
        shift.calendar_event.category_id = Category.type("Calendar::Event").find_or_create_by!(name: "Shift") { |category|
          category.system = true
        }.id
      end
    end

    trait :open do
      employee { nil }
    end
  end
end
