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
class Client::SopGuide < ApplicationRecord
  self.table_name = "client_sop_guides"

  ENCRYPTED_TEXT_FIELDS = %i[
    routines
    transfers
    devices
    emergency_packs
    additional_notes
  ].freeze

  ENCRYPTED_TEXT_FIELDS.each { |field| encrypts field }

  belongs_to :client, inverse_of: :sop_guide

  validates :client_id, uniqueness: true
end
