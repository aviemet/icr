# == Schema Information
#
# Table name: mar_schedules
#
#  id                    :uuid             not null, primary key
#  days_of_week          :integer          is an Array
#  ends_on               :date
#  starts_on             :date             not null
#  times_of_day          :string           default([]), not null, is an Array
#  window_after_minutes  :integer          not null
#  window_before_minutes :integer          not null
#  created_at            :datetime         not null
#  updated_at            :datetime         not null
#  prescription_id       :uuid             not null
#
# Indexes
#
#  index_mar_schedules_on_prescription_id  (prescription_id)
#
# Foreign Keys
#
#  fk_rails_...  (prescription_id => prescriptions.id)
#
FactoryBot.define do
  factory :mar_schedule, class: "Mar::Schedule" do
    prescription
    times_of_day { ["08:00"] }
    starts_on { Date.current - 30 }
    window_before_minutes { 60 }
    window_after_minutes { 60 }
  end
end
