# == Schema Information
#
# Table name: client_health_passport_adls
#
#  id                 :uuid             not null, primary key
#  activity           :string           not null
#  assistance_level   :string
#  equipment          :text
#  notes              :text
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  health_passport_id :uuid             not null
#
# Indexes
#
#  index_client_health_passport_adls_on_health_passport_id     (health_passport_id)
#  index_client_health_passport_adls_on_passport_and_activity  (health_passport_id,activity) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (health_passport_id => client_health_passports.id) ON DELETE => cascade
#
FactoryBot.define do
  factory :client_health_passport_adl, class: "Client::HealthPassportAdl" do
    health_passport factory: :client_health_passport
    activity { "bathing" }
    assistance_level { "some_assistance" }
    equipment { "Shower chair" }
    notes { "Prefers evening showers" }
  end
end
