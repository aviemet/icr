# == Schema Information
#
# Table name: client_diagnoses
#
#  id           :uuid             not null, primary key
#  active       :boolean          default(TRUE), not null
#  code         :text
#  diagnosed_on :date
#  name         :text             not null
#  notes        :text
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  client_id    :uuid             not null
#  doctor_id    :uuid
#
# Indexes
#
#  index_client_diagnoses_on_client_id  (client_id)
#  index_client_diagnoses_on_doctor_id  (doctor_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (doctor_id => doctors.id)
#
class Client::Diagnosis < ApplicationRecord
  self.table_name = "client_diagnoses"

  encrypts :name
  encrypts :code
  encrypts :notes

  belongs_to :client
  belongs_to :doctor, optional: true

  validates :name, presence: true

  scope :active, -> { where(active: true) }
  scope :includes_associated, -> { includes(:client, :doctor) }
end
