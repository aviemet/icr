# == Schema Information
#
# Table name: mar_administrations
#
#  id                   :uuid             not null, primary key
#  administration_mode  :integer          not null
#  amount               :decimal(, )
#  amount_unit          :integer
#  attested_at          :datetime         not null
#  notes                :text
#  occurred_at          :datetime         not null
#  outcome              :integer          not null
#  prn_effectiveness    :integer
#  prn_follow_up_due_at :datetime
#  prn_follow_up_notes  :text
#  prn_followed_up_at   :datetime
#  prn_reason           :text
#  reason               :text
#  route                :integer
#  void_reason          :text
#  voided_at            :datetime
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  administered_by_id   :uuid             not null
#  client_id            :uuid             not null
#  dose_id              :uuid
#  prescription_id      :uuid             not null
#  replaces_id          :uuid
#  shift_id             :uuid
#  witness_id           :uuid
#
# Indexes
#
#  index_mar_administrations_on_administered_by_id         (administered_by_id)
#  index_mar_administrations_on_client_id_and_occurred_at  (client_id,occurred_at)
#  index_mar_administrations_on_dose_id                    (dose_id)
#  index_mar_administrations_on_prescription_id            (prescription_id)
#  index_mar_administrations_on_prn_follow_up_due_at       (prn_follow_up_due_at) WHERE ((prn_followed_up_at IS NULL) AND (voided_at IS NULL))
#  index_mar_administrations_on_replaces_id                (replaces_id)
#  index_mar_administrations_on_shift_id                   (shift_id)
#  index_mar_administrations_on_witness_id                 (witness_id)
#
# Foreign Keys
#
#  fk_rails_...  (administered_by_id => employees.id)
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (dose_id => mar_doses.id)
#  fk_rails_...  (prescription_id => prescriptions.id)
#  fk_rails_...  (replaces_id => mar_administrations.id)
#  fk_rails_...  (shift_id => shifts.id)
#  fk_rails_...  (witness_id => employees.id)
#
FactoryBot.define do
  factory :mar_administration, class: "Mar::Administration" do
    prescription
    client { prescription.client }
    administered_by factory: [:employee, :employed]
    outcome { "given" }
    occurred_at { Time.current }
    attested_at { Time.current }
    administration_mode { prescription.administration_mode }
  end
end
