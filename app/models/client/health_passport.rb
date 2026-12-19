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
class Client::HealthPassport < ApplicationRecord
  self.table_name = "client_health_passports"

  ENCRYPTED_TEXT_FIELDS = %i[
    adls
    adaptive_supports
    behavior_supports
    routines
    risk_flags
    distress_signs
  ].freeze

  ENCRYPTED_TEXT_FIELDS.each { |field| encrypts field }

  belongs_to :client

  has_many :adl_entries,
    class_name: "Client::HealthPassportAdl",
    dependent: :destroy,
    inverse_of: :health_passport

  accepts_nested_attributes_for :adl_entries, allow_destroy: true

  validates :client_id, uniqueness: true

  before_validation :drop_blank_adl_entries

  private

  def drop_blank_adl_entries
    adl_entries.select(&:blank_entry?).each do |entry|
      if entry.new_record?
        adl_entries.delete(entry)
      else
        entry.mark_for_destruction
      end
    end
  end
end
