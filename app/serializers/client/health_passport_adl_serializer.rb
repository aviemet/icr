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
class Client::HealthPassportAdlSerializer < ApplicationSerializer
  object_as :health_passport_adl, model: "Client::HealthPassportAdl"

  attributes(
    :health_passport_id,
    :equipment,
    :notes,
  )

  type "HealthPassportActivity"
  delegate :activity, to: :@object

  type "HealthPassportAssistanceLevel", optional: true
  delegate :assistance_level, to: :@object
end
