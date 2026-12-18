# == Schema Information
#
# Table name: phones
#
#  id          :uuid             not null, primary key
#  extension   :string
#  name        :string
#  notes       :text
#  number      :string           not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  category_id :uuid             not null
#  contact_id  :uuid
#
# Indexes
#
#  index_phones_on_category_id  (category_id)
#  index_phones_on_contact_id   (contact_id)
#
# Foreign Keys
#
#  fk_rails_...  (category_id => categories.id)
#  fk_rails_...  (contact_id => contacts.id)
#
FactoryBot.define do
  factory :phone, class: "Contact::Phone" do
    name { Faker::Lorem.word.capitalize }
    number do
      Faker::Base.with_locale("en-US") do
        "#{Faker::PhoneNumber.area_code}-#{Faker::PhoneNumber.exchange_code}-#{Faker::PhoneNumber.subscriber_number}"
      end
    end

    contact

    after(:build) do |phone|
      phone.category ||= Category.find_or_create_by!(
        categorizable_type: "Contact::Phone",
        name: "Home",
      )
    end
  end
end
