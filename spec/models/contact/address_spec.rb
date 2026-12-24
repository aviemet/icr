# == Schema Information
#
# Table name: addresses
#
#  id          :uuid             not null, primary key
#  address     :string           not null
#  address_2   :string
#  city        :string
#  country     :integer
#  geocoded_at :datetime
#  latitude    :decimal(10, 7)
#  longitude   :decimal(10, 7)
#  name        :string
#  notes       :text
#  postal      :string
#  region      :string
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  category_id :uuid             not null
#  contact_id  :uuid
#
# Indexes
#
#  index_addresses_on_category_id  (category_id)
#  index_addresses_on_contact_id   (contact_id)
#
# Foreign Keys
#
#  fk_rails_...  (category_id => categories.id)
#  fk_rails_...  (contact_id => contacts.id)
#
require "rails_helper"

RSpec.describe Contact::Address do
  describe "Validations" do
    it "is valid with valid attributes" do
      expect(build(:address)).to be_valid
    end

    it "is invalid with missing attributes" do
      %i(address name).each do |attr|
        expect(build(:address, attr => nil)).not_to be_valid
      end
    end
  end
end
