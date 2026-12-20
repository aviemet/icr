# == Schema Information
#
# Table name: prescriptions
#
#  id                       :uuid             not null, primary key
#  administration_mode      :integer          default("assisted_self"), not null
#  controlled_schedule      :integer
#  discontinued_at          :datetime
#  discontinued_reason      :text
#  ends_at                  :date
#  instructions             :text
#  prn_follow_up_minutes    :integer
#  prn_indication           :text
#  prn_max_doses_per_day    :integer
#  prn_min_interval_minutes :integer
#  rx_number                :text
#  starts_at                :date
#  track_inventory          :boolean          default(FALSE), not null
#  units_per_dose           :decimal(, )      default(1.0), not null
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  client_id                :uuid             not null
#  doctor_id                :uuid             not null
#  dosage_id                :uuid             not null
#  medication_id            :uuid             not null
#  pharmacy_id              :uuid
#  replaces_id              :uuid
#
# Indexes
#
#  index_prescriptions_on_client_id      (client_id)
#  index_prescriptions_on_doctor_id      (doctor_id)
#  index_prescriptions_on_dosage_id      (dosage_id)
#  index_prescriptions_on_medication_id  (medication_id)
#  index_prescriptions_on_pharmacy_id    (pharmacy_id)
#  index_prescriptions_on_replaces_id    (replaces_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (doctor_id => doctors.id)
#  fk_rails_...  (dosage_id => dosages.id)
#  fk_rails_...  (medication_id => medications.id)
#  fk_rails_...  (pharmacy_id => pharmacies.id)
#  fk_rails_...  (replaces_id => prescriptions.id)
#
FactoryBot.define do
  factory :prescription do
    medication
    client
    doctor
    dosage

    trait :active do
      starts_at { 1.month.ago }
    end

    trait :historical do
      starts_at { 2.years.ago }
      ends_at { 5.months.ago }
    end
  end
end
