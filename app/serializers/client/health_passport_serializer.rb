# == Schema Information
#
# Table name: client_health_passports
#
#  id                :uuid             not null, primary key
#  adaptive_supports :text
#  adls              :text
#  behavior_supports :text
#  distress_signs    :text
#  reviewed_on       :date
#  risk_flags        :text
#  routines          :text
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  client_id         :uuid             not null
#
# Indexes
#
#  index_client_health_passports_on_client_id  (client_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#
class Client::HealthPassportSerializer < ApplicationSerializer
  object_as :health_passport, model: "Client::HealthPassport"

  attributes(
    :client_id,
    :adls,
    :adaptive_supports,
    :behavior_supports,
    :routines,
    :risk_flags,
    :distress_signs,
    :reviewed_on,
  )
end
