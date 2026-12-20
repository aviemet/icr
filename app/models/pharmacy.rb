# == Schema Information
#
# Table name: pharmacies
#
#  id         :uuid             not null, primary key
#  address    :text
#  fax        :string
#  name       :string           not null
#  notes      :text
#  phone      :string
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_pharmacies_on_name  (name)
#
class Pharmacy < ApplicationRecord
  has_many :prescriptions, dependent: :nullify

  validates :name, presence: true

  scope :ordered, -> { order(:name) }
end
