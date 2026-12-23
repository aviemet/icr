# == Schema Information
#
# Table name: client_sop_guides
#
#  id               :uuid             not null, primary key
#  additional_notes :text
#  devices          :text
#  emergency_packs  :text
#  reviewed_on      :date
#  routines         :text
#  transfers        :text
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#  client_id        :uuid             not null
#
# Indexes
#
#  index_client_sop_guides_on_client_id  (client_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#
class Client::SopGuideSerializer < ApplicationSerializer
  object_as :sop_guide, model: "Client::SopGuide"

  attributes(
    :client_id,
    :reviewed_on,
    :routines,
    :transfers,
    :devices,
    :emergency_packs,
    :additional_notes,
  )
end
