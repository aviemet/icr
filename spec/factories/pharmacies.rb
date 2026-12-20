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
FactoryBot.define do
  factory :pharmacy do
    sequence(:name) { |number| "Pharmacy #{number}" }
    phone { "555-010-0100" }
  end
end
