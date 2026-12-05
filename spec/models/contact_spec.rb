# == Schema Information
#
# Table name: contacts
#
#  id                 :uuid             not null, primary key
#  contactable_type   :string           not null
#  notes              :text
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  contactable_id     :uuid             not null
#  primary_address_id :uuid
#  primary_email_id   :uuid
#  primary_phone_id   :uuid
#
# Indexes
#
#  index_contacts_on_contactable         (contactable_type,contactable_id)
#  index_contacts_on_primary_address_id  (primary_address_id)
#  index_contacts_on_primary_email_id    (primary_email_id)
#  index_contacts_on_primary_phone_id    (primary_phone_id)
#
# Foreign Keys
#
#  fk_rails_...  (primary_address_id => addresses.id) ON DELETE => nullify
#  fk_rails_...  (primary_email_id => emails.id) ON DELETE => nullify
#  fk_rails_...  (primary_phone_id => phones.id) ON DELETE => nullify
#
require "rails_helper"

RSpec.describe Contact do
  describe "Validations" do
    it "is valid with valid attributes" do
      contact = build(:contact, :for_person)
      expect(contact).to be_valid
    end
  end

  describe "Associations" do
    it { is_expected.to belong_to(:primary_address).optional }
    it { is_expected.to belong_to(:primary_email).optional }
    it { is_expected.to belong_to(:primary_phone).optional }

    describe "primary contact method" do
      it "updates primary contact method when the primary contact method is destroyed" do
        contact = create(:contact, :for_person)

        address_1 = create(:address, { contact: })
        address_2 = create(:address, { contact: })

        email_1 = create(:email, { contact: })
        email_2 = create(:email, { contact: })

        phone_1 = create(:phone, { contact: })
        phone_2 = create(:phone, { contact: })

        expect(contact.primary_address).to eq(address_1)
        expect(contact.primary_email).to eq(email_1)
        expect(contact.primary_phone).to eq(phone_1)

        address_1.destroy
        email_1.destroy
        phone_1.destroy
        contact.reload

        expect(contact.primary_address).to eq(address_2)
        expect(contact.primary_email).to eq(email_2)
        expect(contact.primary_phone).to eq(phone_2)
      end

      it "doesn't update primary contact method when a non-primary contact method is destroyed" do
        contact = create(:contact, :for_person)

        address_1 = create(:address, { contact: })
        address_2 = create(:address, { contact: })

        email_1 = create(:email, { contact: })
        email_2 = create(:email, { contact: })

        phone_1 = create(:phone, { contact: })
        phone_2 = create(:phone, { contact: })

        expect(contact.primary_address).to eq(address_1)
        expect(contact.primary_email).to eq(email_1)
        expect(contact.primary_phone).to eq(phone_1)

        address_2.destroy
        email_2.destroy
        phone_2.destroy
        contact.reload

        expect(contact.primary_address).to eq(address_1)
        expect(contact.primary_email).to eq(email_1)
        expect(contact.primary_phone).to eq(phone_1)
      end

      it "resolves primary contact methods without writing to the database" do
        contact = create(:contact, :for_person)
        phone = create(:phone, contact: contact)
        email = create(:email, contact: contact)
        address = create(:address, contact: contact)
        contact.update!(primary_phone: nil, primary_email: nil, primary_address: nil)

        expect {
          expect(contact.resolved_primary_phone).to eq(phone)
          expect(contact.resolved_primary_email).to eq(email)
          expect(contact.resolved_primary_address).to eq(address)
        }.not_to(change { contact.reload.attributes.slice("primary_phone_id", "primary_email_id", "primary_address_id") })
      end
    end
  end
end
