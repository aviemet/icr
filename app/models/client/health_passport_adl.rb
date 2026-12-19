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
class Client::HealthPassportAdl < ApplicationRecord
  self.table_name = "client_health_passport_adls"

  ADL_ACTIVITIES = %w[
    bathing
    grooming
    dressing
    toileting
    continence
    transferring
    mobility
    eating
  ].freeze

  IADL_ACTIVITIES = %w[
    meal_preparation
    housekeeping
    laundry
    shopping
    transportation
    medication_management
    finances
    telephone
  ].freeze

  ACTIVITIES = (ADL_ACTIVITIES + IADL_ACTIVITIES).freeze

  ASSISTANCE_LEVELS = %w[
    independent
    supervision
    some_assistance
    extensive_assistance
    total_assistance
  ].freeze

  encrypts :equipment
  encrypts :notes

  belongs_to :health_passport,
    class_name: "Client::HealthPassport",
    inverse_of: :adl_entries

  validates :activity, presence: true, inclusion: { in: ACTIVITIES }
  validates :activity, uniqueness: { scope: :health_passport_id }
  validates :assistance_level, inclusion: { in: ASSISTANCE_LEVELS }, allow_blank: true

  scope :ordered, -> {
    in_order_of(:activity, ACTIVITIES)
  }

  def blank_entry?
    assistance_level.blank? && equipment.blank? && notes.blank?
  end
end
