# == Schema Information
#
# Table name: clock_entries
#
#  id                        :uuid             not null, primary key
#  clock_in_accuracy_m       :decimal(10, 2)
#  clock_in_distance_m       :decimal(10, 2)
#  clock_in_geofence_status  :string           default("unavailable"), not null
#  clock_in_lat              :decimal(10, 7)
#  clock_in_lng              :decimal(10, 7)
#  clock_in_recorded_at      :datetime
#  clock_in_source           :string           default("gps"), not null
#  clock_out_accuracy_m      :decimal(10, 2)
#  clock_out_distance_m      :decimal(10, 2)
#  clock_out_geofence_status :string
#  clock_out_lat             :decimal(10, 7)
#  clock_out_lng             :decimal(10, 7)
#  clock_out_recorded_at     :datetime
#  clock_out_source          :string
#  clocked_in_at             :datetime
#  clocked_out_at            :datetime
#  employee_note             :text
#  reconciled_ends_at        :datetime
#  reconciled_starts_at      :datetime
#  revision_reason_code      :string
#  status                    :string           default("clocked_in"), not null
#  variance_minutes          :integer
#  verified_at               :datetime
#  created_at                :datetime         not null
#  updated_at                :datetime         not null
#  employee_id               :uuid             not null
#  shift_id                  :uuid             not null
#
# Indexes
#
#  index_clock_entries_on_employee_id                    (employee_id)
#  index_clock_entries_on_employee_id_and_clocked_in_at  (employee_id,clocked_in_at)
#  index_clock_entries_on_open_employee_id               (employee_id) UNIQUE WHERE ((status)::text = 'clocked_in'::text)
#  index_clock_entries_on_shift_id                       (shift_id) UNIQUE
#  index_clock_entries_on_status                         (status)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (shift_id => shifts.id)
#
class ClockEntrySerializer < ApplicationSerializer
  attributes(
    :id,
    :shift_id,
    :employee_id,
    :status,
    :clocked_in_at,
    :clock_in_recorded_at,
    :clock_in_lat,
    :clock_in_lng,
    :clock_in_accuracy_m,
    :clock_in_distance_m,
    :clock_in_source,
    :clock_in_geofence_status,
    :clocked_out_at,
    :clock_out_recorded_at,
    :clock_out_lat,
    :clock_out_lng,
    :clock_out_accuracy_m,
    :clock_out_distance_m,
    :clock_out_source,
    :clock_out_geofence_status,
    :variance_minutes,
    :employee_note,
    :revision_reason_code,
    :reconciled_starts_at,
    :reconciled_ends_at,
    :verified_at,
  )

  attribute :review_reasons, type: "string[]" do
    @object.review_reasons
  end

  attribute :effective_starts_at do
    @object.effective_starts_at
  end

  attribute :effective_ends_at do
    @object.effective_ends_at
  end

  attribute :employee_name do
    @object.employee&.person&.name
  end

  attribute :scheduled_starts_at do
    @object.shift&.calendar_event&.starts_at
  end

  attribute :scheduled_ends_at do
    @object.shift&.calendar_event&.ends_at
  end

  attribute :client_names do
    (@object.shift&.calendar_event&.clients || []).map { |client| client.person&.name }.compact
  end
end
